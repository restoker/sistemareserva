'use client';

import { useDisclosure } from '@heroui/react';
import DejarAdelantoForm from './DejarAdelantoForm';
import { Habitacion, Hospedaje, TipoComprobante, TipoPago } from '@/interfaces';
import { useState } from 'react';
import ModalDeleteEstadia from './ModalDeleteEstadia';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import formatPrice from '@/lib/format-price';
import { format, differenceInCalendarDays } from 'date-fns';
import { es } from 'date-fns/locale';
import {
    BanknotesIcon,
    ArrowsRightLeftIcon,
    ReceiptPercentIcon,
    IdentificationIcon,
    TrashIcon,
    ChevronRightIcon,
    ArrowLeftIcon,
} from '@heroicons/react/24/outline';

const Administration = ({
    room,
    hospedaje,
    tiposPago,
    tipoComprobantes,
}: {
    room: Habitacion;
    hospedaje: Hospedaje;
    tiposPago: TipoPago[];
    tipoComprobantes: TipoComprobante[];
}) => {
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [open, setOpen] = useState(false);
    const router = useRouter();

    // Financial & stay calculations from real record data
    const totalHospedaje = Number(hospedaje.pago) || 0;
    const adelantoAbonado = Number(hospedaje.adelanto) || 0;
    const precioAcordado = Number(hospedaje.precioAcordado) || Number(room.precio) || 0;
    const deudaPendiente = Math.max(0, totalHospedaje - adelantoAbonado);
    const pctPagado =
        totalHospedaje > 0
            ? Math.min(100, Math.round((adelantoAbonado / totalHospedaje) * 100))
            : 0;

    const fechaEntrada = hospedaje.fechaEntrada ? new Date(hospedaje.fechaEntrada) : null;
    const fechaSalida = hospedaje.fechaSalida ? new Date(hospedaje.fechaSalida) : null;

    const nochesCalculadas =
        fechaEntrada && fechaSalida
            ? Math.max(1, differenceInCalendarDays(fechaSalida, fechaEntrada))
            : 1;

    const entradaCorta = fechaEntrada
        ? format(fechaEntrada, "d MMM yyyy", { locale: es })
        : '-';
    const salidaCorta = fechaSalida
        ? format(fechaSalida, "d MMM yyyy", { locale: es })
        : '-';

    const entradaCompleta = fechaEntrada
        ? format(fechaEntrada, "dd/MM/yyyy · HH:mm", { locale: es })
        : '-';
    const salidaCompleta = fechaSalida
        ? format(fechaSalida, "dd/MM/yyyy · HH:mm", { locale: es })
        : '-';

    const tipoNombre = room.tipoHabitacion?.nombre || room.nombre || 'Estándar';

    const operationalActions = [
        {
            id: 'precuenta',
            title: 'Pre cuenta y Checkout',
            subtitle:
                'Revisar consumos adicionales, liquidar saldo pendiente, emitir comprobante y cerrar la estadía.',
            metaLabel: 'Liquidación',
            metaValue:
                deudaPendiente > 0
                    ? `Por cobrar: ${formatPrice(deudaPendiente)}`
                    : 'Cuenta al día',
            metaTone:
                deudaPendiente > 0
                    ? 'bg-amber-950/70 text-amber-300 border-amber-800/80'
                    : 'bg-emerald-950/70 text-emerald-300 border-emerald-800/80',
            cta: 'Ir a Pre cuenta y Checkout',
            icon: ReceiptPercentIcon,
            isPrimaryHighlight: true,
            onClick: () =>
                router.push(`/dashboard/recepcion/ocupado/${room.id}/checkout`),
        },
        {
            id: 'adelanto',
            title: 'Registrar adelanto',
            subtitle:
                'Ingresar un abono o pago parcial a la cuenta de alojamiento con medio de pago y comprobante.',
            metaLabel: 'Abonos',
            metaValue: `Abonado: ${formatPrice(adelantoAbonado)} (${pctPagado}%)`,
            metaTone: 'bg-zinc-800 text-zinc-200 border-zinc-700',
            cta: 'Registrar abono parcial',
            icon: BanknotesIcon,
            isPrimaryHighlight: false,
            onClick: () => onOpenChange(),
        },
        {
            id: 'tarjeta',
            title: 'Tarjeta de registro',
            subtitle:
                'Completar datos de los huéspedes titulares o acompañantes y generar la ficha oficial en PDF.',
            metaLabel: 'Documento',
            metaValue: hospedaje.numeroPersonas
                ? `${hospedaje.numeroPersonas} ${hospedaje.numeroPersonas === 1 ? 'huésped' : 'huéspedes'}`
                : 'Ficha PDF',
            metaTone: 'bg-zinc-800 text-zinc-200 border-zinc-700',
            cta: 'Abrir tarjeta de registro',
            icon: IdentificationIcon,
            isPrimaryHighlight: false,
            onClick: () =>
                router.push(`/dashboard/recepcion/ocupado/${room.id}/tarjeta`),
        },
        {
            id: 'cambiar',
            title: 'Cambiar de habitación',
            subtitle:
                'Trasladar la estadía activa y sus registros asociados a otra habitación disponible.',
            metaLabel: 'Reasignación',
            metaValue: `Actual: Hab. ${room.numero} · Piso ${room.nivel}`,
            metaTone: 'bg-zinc-800 text-zinc-200 border-zinc-700',
            cta: 'Cambiar de habitación',
            icon: ArrowsRightLeftIcon,
            isPrimaryHighlight: false,
            onClick: () =>
                router.push(
                    `/dashboard/recepcion/ocupado/${room.id}/cambiar?hospedajeId=${hospedaje.id}`
                ),
        },
    ];

    return (
        <>
            <DejarAdelantoForm
                hospedaje={hospedaje}
                isOpen={isOpen}
                onOpen={onOpen}
                onOpenChange={onOpenChange}
                tiposPago={tiposPago}
                tipoComprobantes={tipoComprobantes}
            />
            <ModalDeleteEstadia
                open={open}
                setOpen={setOpen}
                hospedaje={hospedaje}
                room={room}
            />

            <div className="w-full max-w-6xl mx-auto px-2 sm:px-4 py-4 sm:py-6 space-y-6">
                {/* 1. TITLE ROW & PRIMARY ACTIONS */}
                <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                    <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-xs text-zinc-400">
                            <Link
                                href="/dashboard/recepcion"
                                className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-zinc-200 transition-colors"
                            >
                                <ArrowLeftIcon className="w-3.5 h-3.5" />
                                <span>Recepción</span>
                            </Link>
                            <span className="text-zinc-600">/</span>
                            <span className="text-zinc-300">Piso {room.nivel}</span>
                            <span className="text-zinc-600">/</span>
                            <span className="text-zinc-300">{tipoNombre}</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white tabular-nums">
                                Habitación N° {room.numero}
                                {room.nombre ? ` · ${room.nombre}` : ''}
                            </h1>

                            {/* <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-950/70 text-rose-300 border border-rose-800/80">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                                Ocupada
                            </span> */}

                            <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${deudaPendiente > 0
                                    ? 'bg-amber-950/60 text-amber-300 border-amber-800/70'
                                    : 'bg-emerald-950/60 text-emerald-300 border-emerald-800/70'
                                    }`}
                            >
                                {deudaPendiente > 0
                                    ? `Saldo pendiente: ${formatPrice(deudaPendiente)}`
                                    : 'Hospedaje saldado'}
                            </span>
                        </div>

                        <p className="text-xs sm:text-sm text-zinc-400 tabular-nums">
                            Estadía del {entradaCorta} al {salidaCorta} ({nochesCalculadas}{' '}
                            {nochesCalculadas === 1 ? 'noche' : 'noches'}) · Tarifa acordada{' '}
                            {formatPrice(precioAcordado)} por noche
                        </p>
                    </div>

                </div>

                {/* 2. DIVIDED KPI LEDGER STRIP */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-zinc-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Lead Figure: Saldo Pendiente */}
                    <div className="p-4 sm:p-5 space-y-1">
                        <span className="text-xs font-medium text-zinc-400 block">
                            Saldo pendiente de hospedaje
                        </span>
                        <div
                            className={`text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums ${deudaPendiente > 0 ? 'text-amber-300' : 'text-emerald-400'
                                }`}
                        >
                            {formatPrice(deudaPendiente)}
                        </div>
                        <p className="text-xs text-zinc-400 tabular-nums">
                            {deudaPendiente > 0
                                ? `Falta cubrir ${100 - pctPagado}% del alojamiento`
                                : 'Alojamiento cubierto al 100%'}
                        </p>
                    </div>

                    {/* Total de Estadía */}
                    <div className="p-4 sm:p-5 space-y-1">
                        <span className="text-xs font-medium text-zinc-400 block">
                            Importe total de estadía
                        </span>
                        <div className="text-xl sm:text-2xl font-semibold text-white tracking-tight tabular-nums">
                            {formatPrice(totalHospedaje)}
                        </div>
                        <p className="text-xs text-zinc-400 tabular-nums">
                            {nochesCalculadas} {nochesCalculadas === 1 ? 'noche' : 'noches'} ×{' '}
                            {formatPrice(precioAcordado)}
                        </p>
                    </div>

                    {/* Adelanto Abonado */}
                    <div className="p-4 sm:p-5 space-y-1">
                        <span className="text-xs font-medium text-zinc-400 block">
                            Adelantos abonados
                        </span>
                        <div className="text-xl sm:text-2xl font-semibold text-emerald-400 tracking-tight tabular-nums">
                            {formatPrice(adelantoAbonado)}
                        </div>
                        <p className="text-xs text-zinc-400 tabular-nums">
                            {adelantoAbonado > 0
                                ? `${pctPagado}% abonado a cuenta`
                                : 'Sin pagos parciales registrados'}
                        </p>
                    </div>

                    {/* Periodo y Ocupación */}
                    <div className="p-4 sm:p-5 space-y-1">
                        <span className="text-xs font-medium text-zinc-400 block">
                            Periodo de ocupación
                        </span>
                        <div className="text-xl sm:text-2xl font-semibold text-zinc-100 tracking-tight tabular-nums">
                            {nochesCalculadas} {nochesCalculadas === 1 ? 'noche' : 'noches'}
                        </div>
                        <p className="text-xs text-zinc-400 tabular-nums">
                            {entradaCorta} → {salidaCorta}
                        </p>
                    </div>
                </div>

                {/* 3. MAIN WORKSPACE: OPERATIONS (LEFT) & STAY LEDGER DETAILS (RIGHT) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                    {/* Left Column: 2x2 High-Contrast Operations Grid */}
                    <div className="lg:col-span-7 bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden flex flex-col">
                        <div className="px-5 py-4 border-b border-zinc-800 bg-zinc-900 flex items-center justify-between gap-2">
                            <div>
                                <h2 className="text-base font-semibold text-white tracking-tight">
                                    Operaciones de la estadía
                                </h2>
                                <p className="text-xs text-zinc-300 mt-0.5">
                                    Seleccione una operación para gestionar cobros, ficha de huéspedes o traslado
                                </p>
                            </div>
                            <span className="text-xs font-medium text-zinc-200 bg-zinc-800 border border-zinc-700 px-2.5 py-1 rounded-md tabular-nums shrink-0">
                                4 módulos
                            </span>
                        </div>

                        <div className="p-4 flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-zinc-950">
                            {operationalActions.map((action) => {
                                const Icon = action.icon;
                                return (
                                    <button
                                        key={action.id}
                                        type="button"
                                        onClick={action.onClick}
                                        className={`group text-left rounded-xl p-4 sm:p-5 border transition-colors cursor-pointer flex flex-col justify-between gap-4 ${action.isPrimaryHighlight
                                                ? 'bg-zinc-900 hover:bg-zinc-800/90 border-zinc-600 hover:border-zinc-400'
                                                : 'bg-zinc-900/90 hover:bg-zinc-800/80 border-zinc-700/90 hover:border-zinc-500'
                                            }`}
                                    >
                                        <div className="space-y-3">
                                            {/* Card Top Row: Neutral Icon Box + Status Pill */}
                                            <div className="flex items-center justify-between gap-2">
                                                <div
                                                    className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${action.isPrimaryHighlight
                                                            ? 'bg-zinc-100 text-zinc-950 border-white'
                                                            : 'bg-zinc-800 group-hover:bg-zinc-700 text-zinc-100 border-zinc-700 group-hover:border-zinc-600'
                                                        }`}
                                                >
                                                    <Icon className="w-5 h-5" />
                                                </div>

                                                <span
                                                    className={`px-2.5 py-1 rounded-md text-xs font-medium border tabular-nums truncate ${action.metaTone}`}
                                                >
                                                    {action.metaValue}
                                                </span>
                                            </div>

                                            {/* Title & Description */}
                                            <div className="space-y-1">
                                                <h3 className="text-base font-bold text-white tracking-tight">
                                                    {action.title}
                                                </h3>
                                                <p className="text-xs text-zinc-300 leading-relaxed">
                                                    {action.subtitle}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Explicit Tactile Action Button Bar */}
                                        <div
                                            className={`w-full h-9 px-3.5 rounded-lg flex items-center justify-between text-xs font-semibold transition-colors ${action.isPrimaryHighlight
                                                    ? 'bg-zinc-100 group-hover:bg-white text-zinc-950'
                                                    : 'bg-zinc-800 group-hover:bg-zinc-700 text-zinc-100 border border-zinc-700 group-hover:border-zinc-500'
                                                }`}
                                        >
                                            <span>{action.cta}</span>
                                            <ChevronRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right Column: Stay & Financial Detail Panel */}
                    <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col justify-between">
                        <div>
                            <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between gap-2">
                                <div>
                                    <h2 className="text-sm font-semibold text-white tracking-tight">
                                        Detalle de cuenta y habitación
                                    </h2>
                                    <p className="text-xs text-zinc-400 mt-0.5">
                                        Cobertura de pago y parámetros del hospedaje activo
                                    </p>
                                </div>
                                <span className="text-xs font-medium text-zinc-300 bg-zinc-800 px-2 py-0.5 rounded tabular-nums shrink-0">
                                    {pctPagado}% cubierto
                                </span>
                            </div>

                            <div className="px-5 pt-4 pb-2 space-y-4">
                                {/* True-ratio progress bar with both ends labelled */}
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between text-xs tabular-nums">
                                        <span className="text-zinc-300 font-medium">
                                            Abonado:{' '}
                                            <strong className="text-emerald-400">
                                                {formatPrice(adelantoAbonado)}
                                            </strong>
                                        </span>
                                        <span className="text-zinc-400">
                                            Total:{' '}
                                            <strong className="text-zinc-200">
                                                {formatPrice(totalHospedaje)}
                                            </strong>
                                        </span>
                                    </div>
                                    <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                                        {pctPagado > 0 && (
                                            <div
                                                style={{ width: `${pctPagado}%` }}
                                                className="h-full bg-emerald-400 transition-[width] duration-300"
                                            />
                                        )}
                                    </div>
                                </div>

                                {/* Key-Value Specifications List */}
                                <dl className="divide-y divide-zinc-800/80 text-xs">
                                    <div className="py-2.5 flex items-center justify-between gap-4">
                                        <dt className="text-zinc-400">Categoría de habitación</dt>
                                        <dd className="text-zinc-200 font-medium text-right">
                                            {tipoNombre}
                                        </dd>
                                    </div>

                                    <div className="py-2.5 flex items-center justify-between gap-4">
                                        <dt className="text-zinc-400">Ubicación y aforo</dt>
                                        <dd className="text-zinc-200 font-medium text-right tabular-nums">
                                            Piso {room.nivel} · {room.capacidad}{' '}
                                            {room.capacidad === 1 ? 'persona' : 'personas'}
                                        </dd>
                                    </div>

                                    <div className="py-2.5 flex items-center justify-between gap-4">
                                        <dt className="text-zinc-400">Huéspedes en estadía</dt>
                                        <dd className="text-zinc-200 font-medium text-right tabular-nums">
                                            {hospedaje.numeroPersonas
                                                ? `${hospedaje.numeroPersonas} ${hospedaje.numeroPersonas === 1
                                                    ? 'persona'
                                                    : 'personas'
                                                }`
                                                : '-'}
                                        </dd>
                                    </div>

                                    <div className="py-2.5 flex items-center justify-between gap-4">
                                        <dt className="text-zinc-400">Check-in registrado</dt>
                                        <dd className="text-zinc-200 font-medium text-right tabular-nums">
                                            {entradaCompleta}
                                        </dd>
                                    </div>

                                    <div className="py-2.5 flex items-center justify-between gap-4">
                                        <dt className="text-zinc-400">Check-out programado</dt>
                                        <dd className="text-zinc-200 font-medium text-right tabular-nums">
                                            {salidaCompleta}
                                        </dd>
                                    </div>

                                    <div className="py-2.5 flex items-center justify-between gap-4">
                                        <dt className="text-zinc-400">Observaciones</dt>
                                        <dd className="text-zinc-300 text-right max-w-[220px] truncate">
                                            {hospedaje.observation &&
                                                hospedaje.observation.trim() !== ''
                                                ? hospedaje.observation
                                                : '-'}
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                        </div>

                        <div className="px-5 py-3 border-t border-zinc-800 bg-zinc-950/50 flex items-center justify-between text-xs tabular-nums">
                            <span className="text-zinc-400">Saldo por cobrar en checkout</span>
                            <span
                                className={`font-semibold ${deudaPendiente > 0 ? 'text-amber-300' : 'text-emerald-400'
                                    }`}
                            >
                                {formatPrice(deudaPendiente)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 4. DESTRUCTIVE ACTION SECTION (ISOLATED AT BOTTOM PER HOUSE RULES) */}
                <div className="bg-zinc-900/70 border border-zinc-800 rounded-xl p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-0.5">
                        <h2 className="text-xs font-semibold text-zinc-200">
                            Anular registro de hospedaje
                        </h2>
                        <p className="text-xs text-zinc-400">
                            Elimina permanentemente la estadía activa de la Habitación N° {room.numero} y libera la unidad. Use esta opción solo si el ingreso fue registrado por error.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setOpen(true)}
                        className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg border border-rose-900/80 bg-rose-950/40 hover:bg-rose-950/80 text-rose-300 hover:text-rose-200 text-xs font-medium transition-colors shrink-0 cursor-pointer self-start sm:self-center"
                    >
                        <TrashIcon className="w-4 h-4 text-rose-400" />
                        <span>Eliminar hospedaje</span>
                    </button>
                </div>
            </div>
        </>
    );
};

export default Administration;

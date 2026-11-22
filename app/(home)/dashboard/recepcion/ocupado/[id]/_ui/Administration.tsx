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
import { useSession } from 'next-auth/react';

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
    const session = useSession();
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
            title: 'Pre cuenta y check-out',
            subtitle:
                'Revisar consumos adicionales, liquidar saldo pendiente, emitir comprobante y cerrar la estadía.',
            metaValue:
                deudaPendiente > 0
                    ? `Por cobrar: ${formatPrice(deudaPendiente)}`
                    : 'Cuenta al día',
            metaTone:
                deudaPendiente > 0
                    ? 'bg-amber-50 text-amber-900 border-amber-200'
                    : 'bg-emerald-50 text-emerald-950 border-emerald-200',
            cta: 'Ir a pre cuenta y check-out',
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
            metaValue: `Abonado: ${formatPrice(adelantoAbonado)} (${pctPagado}%)`,
            metaTone: 'bg-zinc-100 text-zinc-800 border-zinc-200',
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
            metaValue: hospedaje.numeroPersonas
                ? `${hospedaje.numeroPersonas} ${hospedaje.numeroPersonas === 1 ? 'huésped' : 'huéspedes'}`
                : 'Ficha PDF',
            metaTone: 'bg-zinc-100 text-zinc-800 border-zinc-200',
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
            metaValue: `Hab. ${room.numero} · Piso ${room.nivel}`,
            metaTone: 'bg-zinc-100 text-zinc-800 border-zinc-200',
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

            <div className="w-full max-w-6xl mx-auto px-1 sm:px-2 pb-8 space-y-6">
                {/* 1. TITLE ROW & STATUS */}
                <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between pb-5 border-b border-zinc-200">
                    <div className="space-y-2 min-w-0">
                        <nav aria-label="Ruta de navegación" className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-600">
                            <Link
                                href="/dashboard/recepcion"
                                className="inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                            >
                                <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
                                <span>Recepción</span>
                            </Link>
                            <span className="text-zinc-400" aria-hidden="true">/</span>
                            <span>Piso {room.nivel}</span>
                            <span className="text-zinc-400" aria-hidden="true">/</span>
                            <span className="text-zinc-900 font-medium">{tipoNombre}</span>
                        </nav>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums">
                                Habitación N° {room.numero}
                                {room.nombre ? ` · ${room.nombre}` : ''}
                            </h1>

                            <span
                                className={`inline-flex flex-none whitespace-nowrap items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-medium border tabular-nums ${deudaPendiente > 0
                                    ? 'bg-amber-50 text-amber-900 border-amber-200'
                                    : 'bg-emerald-50 text-emerald-950 border-emerald-200'
                                    }`}
                            >
                                <span
                                    className={`size-1.5 rounded-full shrink-0 ${deudaPendiente > 0 ? 'bg-amber-600' : 'bg-emerald-600'
                                        }`}
                                    aria-hidden="true"
                                />
                                {deudaPendiente > 0
                                    ? `Saldo pendiente: ${formatPrice(deudaPendiente)}`
                                    : 'Hospedaje saldado'}
                            </span>
                        </div>

                        <p className="text-sm text-zinc-600 tabular-nums">
                            Estadía del {entradaCorta} al {salidaCorta} ({nochesCalculadas}{' '}
                            {nochesCalculadas === 1 ? 'noche' : 'noches'}) · Tarifa acordada{' '}
                            {formatPrice(precioAcordado)} / noche
                        </p>
                    </div>
                </header>

                {/* 2. DIVIDED KPI LEDGER STRIP */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 border border-zinc-200 rounded-lg overflow-hidden">
                    {/* Lead Figure: Saldo Pendiente */}
                    <div className="bg-white p-4 sm:p-5 space-y-1">
                        <span className="text-xs font-medium text-zinc-600 block">
                            Saldo pendiente de hospedaje
                        </span>
                        <div
                            className={`text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums ${deudaPendiente > 0 ? 'text-amber-900' : 'text-emerald-800'
                                }`}
                        >
                            {formatPrice(deudaPendiente)}
                        </div>
                        <p className="text-xs text-zinc-600 tabular-nums">
                            {deudaPendiente > 0
                                ? `Falta cubrir ${100 - pctPagado}% del alojamiento`
                                : 'Alojamiento cubierto al 100%'}
                        </p>
                    </div>

                    {/* Total de Estadía */}
                    <div className="bg-zinc-50/70 p-4 sm:p-5 space-y-1">
                        <span className="text-xs font-medium text-zinc-600 block">
                            Importe total de estadía
                        </span>
                        <div className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                            {formatPrice(totalHospedaje)}
                        </div>
                        <p className="text-xs text-zinc-600 tabular-nums">
                            {nochesCalculadas} {nochesCalculadas === 1 ? 'noche' : 'noches'} ×{' '}
                            {formatPrice(precioAcordado)}
                        </p>
                    </div>

                    {/* Adelanto Abonado */}
                    <div className="bg-zinc-50/70 p-4 sm:p-5 space-y-1">
                        <span className="text-xs font-medium text-zinc-600 block">
                            Adelantos abonados
                        </span>
                        <div
                            className={`text-xl sm:text-2xl font-semibold tracking-tight tabular-nums ${adelantoAbonado > 0 ? 'text-emerald-800' : 'text-zinc-950'
                                }`}
                        >
                            {formatPrice(adelantoAbonado)}
                        </div>
                        <p className="text-xs text-zinc-600 tabular-nums">
                            {adelantoAbonado > 0
                                ? `${pctPagado}% abonado a cuenta`
                                : 'Sin pagos parciales registrados'}
                        </p>
                    </div>

                    {/* Periodo y Ocupación */}
                    <div className="bg-zinc-50/70 p-4 sm:p-5 space-y-1">
                        <span className="text-xs font-medium text-zinc-600 block">
                            Periodo de ocupación
                        </span>
                        <div className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                            {nochesCalculadas} {nochesCalculadas === 1 ? 'noche' : 'noches'}
                        </div>
                        <p className="text-xs text-zinc-600 tabular-nums">
                            {entradaCorta} → {salidaCorta}
                        </p>
                    </div>
                </div>

                {/* 3. MAIN WORKSPACE: OPERATIONS (LEFT) & STAY LEDGER DETAILS (RIGHT) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                    {/* Left Column: 2x2 Operations Grid */}
                    <section className="lg:col-span-7 bg-white border border-zinc-200 rounded-lg overflow-hidden flex flex-col">
                        <div className="px-5 py-4 border-b border-zinc-200 bg-zinc-50/70">
                            <h2 className="text-base font-semibold text-zinc-950 tracking-tight">
                                Operaciones de la estadía
                            </h2>
                            <p className="text-xs text-zinc-600 mt-0.5">
                                Gestiona cobros, abonos parciales, ficha de huéspedes o traslado de habitación.
                            </p>
                        </div>

                        <div className="p-4 flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-white">
                            {operationalActions.map((action) => {
                                const Icon = action.icon;
                                return (
                                    <button
                                        key={action.id}
                                        type="button"
                                        onClick={action.onClick}
                                        className={`group text-left rounded-lg p-4 border transition-colors cursor-pointer flex flex-col justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${action.isPrimaryHighlight
                                            ? 'bg-zinc-50/80 hover:bg-zinc-50 border-zinc-300 hover:border-zinc-400'
                                            : 'bg-white hover:bg-zinc-50/70 border-zinc-200 hover:border-zinc-300'
                                            }`}
                                    >
                                        <div className="space-y-2.5">
                                            {/* Status Pill Row */}
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <Icon className="size-4 text-zinc-600 shrink-0" aria-hidden="true" />
                                                    <h3 className="text-sm font-semibold text-zinc-950 tracking-tight truncate">
                                                        {action.title}
                                                    </h3>
                                                </div>
                                            </div>

                                            <span
                                                className={`inline-flex max-w-full px-2 py-0.5 rounded text-xs font-medium border tabular-nums truncate ${action.metaTone}`}
                                            >
                                                {action.metaValue}
                                            </span>

                                            <p className="text-xs text-zinc-600 leading-relaxed">
                                                {action.subtitle}
                                            </p>
                                        </div>

                                        {/* Explicit Tactile Action Bar */}
                                        <div
                                            className={`w-full h-9 px-3 rounded-md flex items-center justify-between text-xs font-medium transition-colors ${action.isPrimaryHighlight
                                                ? 'bg-zinc-900 group-hover:bg-zinc-800 text-white'
                                                : 'bg-white group-hover:bg-zinc-100 text-zinc-900 border border-zinc-300 group-hover:border-zinc-400'
                                                }`}
                                        >
                                            <span>{action.cta}</span>
                                            <ChevronRightIcon
                                                className={`size-4 transition-transform duration-150 group-hover:translate-x-0.5 ${action.isPrimaryHighlight ? 'text-white' : 'text-zinc-500'
                                                    }`}
                                                aria-hidden="true"
                                            />
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    {/* Right Column: Stay & Financial Detail Panel */}
                    <section className="lg:col-span-5 bg-white border border-zinc-200 rounded-lg overflow-hidden flex flex-col justify-between">
                        <div>
                            <div className="px-5 py-4 border-b border-zinc-200 bg-zinc-50/70 flex items-center justify-between gap-2">
                                <div>
                                    <h2 className="text-base font-semibold text-zinc-950 tracking-tight">
                                        Detalle de cuenta y habitación
                                    </h2>
                                    <p className="text-xs text-zinc-600 mt-0.5">
                                        Cobertura de pago y parámetros del hospedaje activo.
                                    </p>
                                </div>
                                <span className="text-xs font-medium text-zinc-800 bg-white border border-zinc-200 px-2 py-0.5 rounded tabular-nums shrink-0">
                                    {pctPagado}% cubierto
                                </span>
                            </div>

                            <div className="px-5 pt-4 pb-2 space-y-4">
                                {/* True-ratio progress bar with both ends labelled */}
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between text-xs tabular-nums">
                                        <span className="text-zinc-600">
                                            Abonado:{' '}
                                            <strong className="font-semibold text-emerald-800">
                                                {formatPrice(adelantoAbonado)}
                                            </strong>
                                        </span>
                                        <span className="text-zinc-600">
                                            Total:{' '}
                                            <strong className="font-semibold text-zinc-950">
                                                {formatPrice(totalHospedaje)}
                                            </strong>
                                        </span>
                                    </div>
                                    <div className="w-full h-2 rounded-full bg-zinc-200 overflow-hidden">
                                        {pctPagado > 0 && (
                                            <div
                                                style={{ width: `${pctPagado}%` }}
                                                className="h-full bg-emerald-600 transition-[width] duration-300"
                                            />
                                        )}
                                    </div>
                                </div>

                                {/* Key-Value Specifications List */}
                                <dl className="divide-y divide-zinc-100 text-xs">
                                    <div className="py-2.5 flex items-center justify-between gap-4">
                                        <dt className="text-zinc-600">Categoría de habitación</dt>
                                        <dd className="text-zinc-950 font-medium text-right">
                                            {tipoNombre}
                                        </dd>
                                    </div>

                                    <div className="py-2.5 flex items-center justify-between gap-4">
                                        <dt className="text-zinc-600">Ubicación y aforo</dt>
                                        <dd className="text-zinc-950 font-medium text-right tabular-nums">
                                            Piso {room.nivel} · {room.capacidad}{' '}
                                            {room.capacidad === 1 ? 'persona' : 'personas'}
                                        </dd>
                                    </div>

                                    <div className="py-2.5 flex items-center justify-between gap-4">
                                        <dt className="text-zinc-600">Huéspedes en estadía</dt>
                                        <dd className="text-zinc-950 font-medium text-right tabular-nums">
                                            {hospedaje.numeroPersonas
                                                ? `${hospedaje.numeroPersonas} ${hospedaje.numeroPersonas === 1 ? 'persona' : 'personas'
                                                }`
                                                : '-'}
                                        </dd>
                                    </div>

                                    <div className="py-2.5 flex items-center justify-between gap-4">
                                        <dt className="text-zinc-600">Check-in registrado</dt>
                                        <dd className="text-zinc-950 font-medium text-right tabular-nums">
                                            {entradaCompleta}
                                        </dd>
                                    </div>

                                    <div className="py-2.5 flex items-center justify-between gap-4">
                                        <dt className="text-zinc-600">Check-out programado</dt>
                                        <dd className="text-zinc-950 font-medium text-right tabular-nums">
                                            {salidaCompleta}
                                        </dd>
                                    </div>

                                    <div className="py-2.5 flex items-center justify-between gap-4">
                                        <dt className="text-zinc-600">Observaciones</dt>
                                        <dd className="text-zinc-800 text-right max-w-[220px] truncate">
                                            {hospedaje.observation && hospedaje.observation.trim() !== ''
                                                ? hospedaje.observation
                                                : '-'}
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                        </div>

                        <div className="px-5 py-3 border-t border-zinc-200 bg-zinc-50/70 flex items-center justify-between text-xs tabular-nums">
                            <span className="text-zinc-600">Saldo por cobrar en check-out</span>
                            <span
                                className={`font-semibold ${deudaPendiente > 0 ? 'text-amber-900' : 'text-emerald-800'
                                    }`}
                            >
                                {formatPrice(deudaPendiente)}
                            </span>
                        </div>
                    </section>
                </div>

                {/* 4. DESTRUCTIVE ACTION SECTION (ISOLATED AT BOTTOM) */}
                <section className="bg-zinc-50/70 border border-zinc-200 rounded-lg p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-0.5">
                        <h2 className="text-sm font-semibold text-zinc-950">
                            Anular registro de hospedaje
                        </h2>
                        <p className="text-xs text-zinc-600 leading-relaxed">
                            Elimina permanentemente la estadía activa de la Habitación N° {room.numero} y libera la unidad. Usa esta opción solo si el ingreso se registró por error.
                        </p>
                    </div>

                    {session && session.data && session.data.user.role === "admin" && <button
                        type="button"
                        onClick={() => setOpen(true)}
                        className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-md border border-rose-300 bg-white hover:bg-rose-50 hover:border-rose-400 text-rose-700 hover:text-rose-800 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 transition-colors shrink-0 cursor-pointer self-start sm:self-center"
                    >
                        <TrashIcon className="size-4 text-rose-700" aria-hidden="true" />
                        <span>Eliminar hospedaje</span>
                    </button>}
                </section>
            </div>
        </>
    );
};

export default Administration;

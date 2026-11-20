'use client';

import dynamic from "next/dynamic";
import Timeline, { CustomMarker, DateHeader, SidebarHeader, TimelineHeaders } from 'react-calendar-timeline';
import 'react-calendar-timeline/dist/style.css';
import './gantt-theme.css';
import moment from 'moment';
import 'moment/locale/es';
import { Habitacion, Reserva } from "@/interfaces";
import { reservationStore } from "@/store/reservationStore";
import { useRouter } from "next/navigation";
import { Tooltip } from "@heroui/react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { TruckIcon } from "@/components/IconRecojo";
import { SparklesIcon, CalendarDaysIcon, UserIcon, ClockIcon } from "@heroicons/react/24/outline";

moment.locale('es');

const ReservaGantt = ({ rooms, reservas }: { rooms: Habitacion[]; reservas: Reserva[] }) => {
    const { setCurrentIdRoom, setRoomNumber, setPrecio, setIndice } = reservationStore();
    const router = useRouter();
    const sortRooms = [...rooms].sort((a, b) => a.numero - b.numero);

    // Grupos de habitaciones con enriquecimiento visual
    const groups = sortRooms.map((room) => {
        return {
            id: room.id,
            title: `Hab. ${room.numero}`,
            subtitle: room.tipoHabitacion?.nombre || 'Estándar',
            roomNumber: room.numero,
            precio: room.precio,
            hasEstadia: (room.estadias?.length || 0) > 0,
        };
    });

    // Estadías activas normalizadas (Ocupado)
    const estadiasNormalized = sortRooms
        .filter((room) => (room.estadias?.length || 0) !== 0)
        .map((room) => {
            const estadia = room.estadias![0] as any;
            const cantidadHuespedes = estadia?.numeroPersonas || room.estadias!.length;
            return {
                id: estadia?.id ? `estadia-${estadia.id}` : `estadia-${room.id}`,
                group: room.id,
                title: 'OCUPADO / EN ESTADÍA',
                start_time: moment(estadia.fechaEntrada),
                end_time: moment(estadia.fechaSalida),
                color: '#ef4444',
                numeroHabitacion: room.numero,
                pasajeros: cantidadHuespedes,
                observaciones: estadia?.observation || 'Huésped alojado actualmente',
                reservante: '',
                recojo: '',
                isReserva: false,
                reingreso: false,
                estado: 'ocupado',
                itemProps: {
                    'data-custom-attribute': 'ocupado',
                    'aria-hidden': true,
                },
            };
        });

    // Reservas normalizadas con codificación de color de lujo
    const items = reservas.map((reserva) => {
        let itemColor = reserva.color || '#10b981';
        if (reserva.estado === 'no-confirmado') {
            itemColor = reserva.color || '#f59e0b';
        } else if (reserva.estado === 'confirmado-recojo') {
            itemColor = reserva.color || '#3b82f6';
        } else if (reserva.isReingreso) {
            itemColor = reserva.color || '#8b5cf6';
        }

        return {
            id: reserva.id,
            group: reserva.habitacionId,
            title: reserva.clienteReservante?.nombreCompleto || 'Reserva Sin Nombre',
            start_time: moment(reserva.fechaEntrada),
            end_time: moment(reserva.fechaSalida),
            color: itemColor,
            numeroHabitacion: reserva.habitacion?.numero,
            recojo: reserva.horaRecojo ? format(new Date(reserva.horaRecojo.toString()), "hh:mm a", { locale: es }) : '',
            isReserva: true,
            reservante: reserva.userReservante?.name || '',
            pasajeros: 0,
            reingreso: reserva.isReingreso || false,
            estado: reserva.estado || 'confirmado',
            observaciones: reserva.observacion || '',
            adelanto: reserva.adelanto || 0,
            precioAcordado: reserva.precioAcordado || 0,
            itemProps: {
                'data-custom-attribute': `${itemColor}`,
                'aria-hidden': true,
            },
        };
    });

    const itemsNormalized = [...estadiasNormalized, ...items];

    return (
        <div className="luxury-gantt-container w-full max-w-full min-w-0 overflow-hidden select-none">
            <Timeline
                groupRenderer={({ group }: any) => {
                    return (
                        <div className="flex items-center justify-between w-full pr-3 pl-1 select-none gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                                <span className="flex items-center justify-center font-bold text-[11px] px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-900 border border-zinc-200 tabular-nums shrink-0">
                                    {group.roomNumber}
                                </span>
                                <span className="text-[11px] font-medium text-zinc-700 truncate" title={group.subtitle}>
                                    {group.subtitle}
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                                <span
                                    className={`h-2 w-2 rounded-full ${group.hasEstadia
                                        ? 'bg-rose-500'
                                        : 'bg-emerald-500'
                                        }`}
                                    title={group.hasEstadia ? 'Ocupada' : 'Libre'}
                                />
                                <span className="text-[10px] font-semibold text-zinc-500 tabular-nums">
                                    S/{group.precio}
                                </span>
                            </div>
                        </div>
                    );
                }}
                itemRenderer={({ item, getItemProps, itemContext, getResizeProps }: any) => {
                    const { left: leftResizeProps, right: rightResizeProps } = getResizeProps();
                    const isOcupado = !item.isReserva;
                    const isReingreso = Boolean(item.reingreso);
                    const hasRecojo = Boolean(item.recojo && item.recojo.toString() !== '');
                    const isPendiente = item.estado === 'no-confirmado';

                    // Definición cromática limpia para tema blanco
                    let styleConfig = {
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        borderColor: '#059669',
                        leftBorderColor: '#047857',
                        glow: 'rgba(16, 185, 129, 0.25)',
                        statusLabel: 'Reserva',
                        statusPill: 'bg-emerald-950/30 text-white border-white/25',
                        dot: 'bg-emerald-200',
                        tooltipDot: 'bg-emerald-500',
                    };

                    if (isOcupado) {
                        styleConfig = {
                            background: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)',
                            borderColor: '#e11d48',
                            leftBorderColor: '#be123c',
                            glow: 'rgba(244, 63, 94, 0.25)',
                            statusLabel: 'En Estadía',
                            statusPill: 'bg-rose-950/30 text-white border-white/25',
                            dot: 'bg-white animate-pulse',
                            tooltipDot: 'bg-rose-500',
                        };
                    } else if (isReingreso) {
                        styleConfig = {
                            background: 'linear-gradient(135deg, #9333ea 0%, #7e22ce 100%)',
                            borderColor: '#7e22ce',
                            leftBorderColor: '#6b21a8',
                            glow: 'rgba(147, 51, 234, 0.25)',
                            statusLabel: 'VIP',
                            statusPill: 'bg-purple-950/30 text-white border-white/25',
                            dot: 'bg-amber-200',
                            tooltipDot: 'bg-purple-500',
                        };
                    } else if (hasRecojo) {
                        styleConfig = {
                            background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
                            borderColor: '#0284c7',
                            leftBorderColor: '#0369a1',
                            glow: 'rgba(14, 165, 233, 0.25)',
                            statusLabel: 'Recojo',
                            statusPill: 'bg-sky-950/30 text-white border-white/25',
                            dot: 'bg-sky-200',
                            tooltipDot: 'bg-sky-500',
                        };
                    } else if (isPendiente) {
                        styleConfig = {
                            background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                            borderColor: '#d97706',
                            leftBorderColor: '#b45309',
                            glow: 'rgba(245, 158, 11, 0.25)',
                            statusLabel: 'Pendiente',
                            statusPill: 'bg-amber-950/30 text-white border-white/25',
                            dot: 'bg-amber-200',
                            tooltipDot: 'bg-amber-500',
                        };
                    } else if (item.color && item.color !== '#10b981') {
                        styleConfig.background = `linear-gradient(135deg, ${item.color} 0%, ${item.color}dd 100%)`;
                        styleConfig.borderColor = item.color;
                        styleConfig.leftBorderColor = item.color;
                    }

                    return (
                        <div
                            {...getItemProps({
                                style: {
                                    zIndex: itemContext.selected ? 60 : 30,
                                    background: styleConfig.background,
                                    borderStyle: 'solid',
                                    borderWidth: '1px',
                                    borderLeftWidth: '4px',
                                    borderColor: styleConfig.borderColor,
                                    borderLeftColor: styleConfig.leftBorderColor,
                                    borderRadius: "7px",
                                    color: '#ffffff',
                                    boxShadow: itemContext.selected
                                        ? `0 0 0 2px #18181b, 0 4px 12px -2px ${styleConfig.glow}`
                                        : `0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.06)`,
                                    overflow: 'hidden',
                                },
                                className: `cursor-pointer transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] hover:brightness-105 active:scale-[0.99]`,
                                onMouseDown: () => {
                                    if (!item.isReserva) return;
                                    if (item.numeroHabitacion) {
                                        setRoomNumber(item.numeroHabitacion as number);
                                    }
                                    router.push(`/dashboard/reservas/edit?id=${item.id}&room=${item.group}`);
                                },
                            })}
                            key={item.id}
                        >
                            {itemContext.useResizeHandle ? <div {...leftResizeProps} /> : null}
                            <div
                                key={item.id}
                                style={{
                                    height: itemContext.dimensions.height,
                                    overflow: "hidden",
                                    paddingLeft: 6,
                                    paddingRight: 6,
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                    display: 'flex',
                                    alignItems: 'center',
                                }}
                            >
                                <Tooltip
                                    delay={120}
                                    closeDelay={80}
                                    placement="top"
                                    classNames={{
                                        content: "p-0 bg-transparent shadow-none border-none",
                                    }}
                                    content={
                                        <div className="w-80 rounded-2xl bg-white p-4 text-xs text-zinc-600 border border-zinc-200 shadow-xl space-y-3">
                                            {/* Header Badge */}
                                            <div className="flex items-center justify-between gap-2 border-b border-zinc-100 pb-2.5">
                                                <div className="flex items-center gap-1.5">
                                                    <span className={`h-2.5 w-2.5 rounded-full ${styleConfig.tooltipDot}`} />
                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-800">
                                                        {isOcupado ? 'Estadía Activa (Hospedado)' : isReingreso ? 'Huésped VIP / Reingreso' : isPendiente ? 'Por Confirmar' : hasRecojo ? 'Reserva con Traslado' : 'Reserva Confirmada'}
                                                    </span>
                                                </div>
                                                <span className="rounded-full bg-zinc-100 border border-zinc-200 px-2 py-0.5 text-[10px] font-bold text-zinc-800">
                                                    Hab #{item.numeroHabitacion}
                                                </span>
                                            </div>

                                            {/* Titular / Cliente */}
                                            <div>
                                                <p className="text-[9px] uppercase font-bold tracking-widest text-zinc-400">
                                                    {isOcupado ? 'Huésped en Habitación' : 'Cliente / Titular'}
                                                </p>
                                                <p className="text-sm font-bold text-zinc-950 truncate">{item.title}</p>
                                            </div>

                                            {/* Fechas */}
                                            <div className="space-y-1.5 text-xs bg-zinc-50 rounded-xl p-2.5 border border-zinc-200/80">
                                                <div className="flex items-center justify-between text-zinc-600">
                                                    <span className="flex items-center gap-1 text-zinc-500 text-[11px]">
                                                        <CalendarDaysIcon className="h-3.5 w-3.5 text-emerald-600" />
                                                        Entrada:
                                                    </span>
                                                    <span className="font-semibold text-zinc-900">
                                                        {format(new Date(item.start_time.toDate()), "dd MMM • hh:mm a", { locale: es })}
                                                    </span>
                                                </div>
                                                <div className="flex items-center justify-between text-zinc-600">
                                                    <span className="flex items-center gap-1 text-zinc-500 text-[11px]">
                                                        <CalendarDaysIcon className="h-3.5 w-3.5 text-amber-600" />
                                                        Salida:
                                                    </span>
                                                    <span className="font-semibold text-zinc-900">
                                                        {format(new Date(item.end_time.toDate()), "dd MMM • hh:mm a", { locale: es })}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Detalles extra */}
                                            <div className="space-y-1.5 text-[11px]">
                                                {isOcupado && item.pasajeros ? (
                                                    <div className="flex items-center justify-between text-zinc-600">
                                                        <span className="text-zinc-500">Huéspedes:</span>
                                                        <span className="font-bold text-zinc-900">{item.pasajeros} persona(s)</span>
                                                    </div>
                                                ) : null}

                                                {hasRecojo ? (
                                                    <div className="flex items-center justify-between rounded-lg bg-sky-50 border border-sky-200 px-2 py-1 text-sky-700">
                                                        <span className="flex items-center gap-1">
                                                            <TruckIcon />
                                                            Traslado Programado:
                                                        </span>
                                                        <span className="font-bold">{item.recojo}</span>
                                                    </div>
                                                ) : null}

                                                {item.reservante ? (
                                                    <div className="flex items-center justify-between text-zinc-500 pt-0.5">
                                                        <span className="flex items-center gap-1">
                                                            <UserIcon className="h-3 w-3" />
                                                            Registrado por:
                                                        </span>
                                                        <span className="text-zinc-800 font-medium">{item.reservante}</span>
                                                    </div>
                                                ) : null}

                                                {item.observaciones ? (
                                                    <div className="mt-1.5 pt-1.5 border-t border-zinc-100 text-zinc-500 text-[10px] italic">
                                                        "{item.observaciones}"
                                                    </div>
                                                ) : null}
                                            </div>

                                            {item.isReserva ? (
                                                <div className="pt-2 border-t border-zinc-100 text-center">
                                                    <span className="text-[10px] text-zinc-600 font-semibold uppercase tracking-wider">
                                                        Clic para editar reserva
                                                    </span>
                                                </div>
                                            ) : null}
                                        </div>
                                    }
                                >
                                    <div className="flex items-center gap-1.5 w-full h-full min-w-0 pr-1 select-none">
                                        {/* Status Chip Indicator */}
                                        <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider shrink-0 border ${styleConfig.statusPill}`}>
                                            <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${styleConfig.dot}`} />
                                            <span>{styleConfig.statusLabel}</span>
                                        </span>

                                        {/* Recojo badge if applicable */}
                                        {hasRecojo && (
                                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-950/35 border border-white/25 text-[9px] font-bold text-white shrink-0">
                                                <TruckIcon size={11} />
                                                {item.recojo && <span className="text-[8px] font-bold">{item.recojo}</span>}
                                            </span>
                                        )}

                                        {/* Title / Guest Name */}
                                        <span className="text-xs font-bold truncate text-white tracking-wide">
                                            {item.title}
                                        </span>
                                    </div>
                                </Tooltip>
                            </div>

                            {itemContext.useResizeHandle ? <div {...rightResizeProps} /> : null}
                        </div>
                    );
                }}
                canMove={false}
                groups={groups}
                items={itemsNormalized}
                key={groups.length}
                defaultTimeStart={Number(moment().add(-4, 'day'))}
                defaultTimeEnd={Number(moment().add(22, 'day'))}
                canResize={false}
                traditionalZoom={true}
                sidebarWidth={230}
                onCanvasDoubleClick={(item, time, e) => {
                    if (!item) return;
                    const matchedRoom = sortRooms.find(room => room.id === item);
                    if (!matchedRoom) return;

                    setCurrentIdRoom(matchedRoom.id);
                    setRoomNumber(matchedRoom.numero);
                    setIndice(sortRooms.findIndex(room => room.id === item));
                    setPrecio(matchedRoom.precio);
                    router.push(`/dashboard/reservas/new?room=${item}`);
                }}
                style={{
                    cursor: 'crosshair',
                    width: '100%',
                    maxWidth: '100%',
                    overflow: 'hidden',
                }}
            >
                <TimelineHeaders className="luxury-gantt-headers">
                    <SidebarHeader>
                        {({ getRootProps }: any) => {
                            return (
                                <div
                                    {...getRootProps()}
                                    className="flex items-center justify-between px-3.5 py-2.5 bg-zinc-100 border-b border-r border-zinc-200"
                                >
                                    <div className="flex items-center gap-1.5">
                                        <SparklesIcon className="h-3.5 w-3.5 text-zinc-500" />
                                        <span className="font-bold text-[10px] uppercase tracking-[0.16em] text-zinc-600">
                                            Habitación
                                        </span>
                                    </div>
                                    <span className="rounded-full bg-white border border-zinc-200 px-2 py-0.5 text-[10px] font-bold text-zinc-700 tabular-nums">
                                        {sortRooms.length}
                                    </span>
                                </div>
                            );
                        }}
                    </SidebarHeader>
                    <DateHeader unit="primaryHeader" />
                    <DateHeader />
                </TimelineHeaders>
                <CustomMarker date={Date.now()}>
                    {({ styles }: any) => {
                        const customStyles = {
                            ...styles,
                            backgroundColor: '#0284c7',
                            boxShadow: '0 0 8px 1px rgba(2, 132, 199, 0.35)',
                            width: '2px',
                            zIndex: 40,
                            pointerEvents: 'none' as const,
                        };
                        return (
                            <div style={customStyles}>
                                <div className="absolute -top-1 left-1/2 -translate-x-1/2 flex items-center justify-center">
                                    <span className="rounded-full bg-sky-600 text-white text-[9px] font-bold px-2 py-0.5 shadow-sm uppercase tracking-wider select-none border border-sky-500">
                                        Hoy
                                    </span>
                                </div>
                            </div>
                        );
                    }}
                </CustomMarker>
            </Timeline>
        </div>
    );
};

export const SvarGantt = dynamic(
    () => Promise.resolve(ReservaGantt),
    { ssr: false }
);

export default ReservaGantt;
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
                                <span className="flex items-center justify-center font-black text-[11px] px-2 py-0.5 rounded-lg bg-stone-900 text-lime-300 border border-lime-500/20 shadow-sm shrink-0">
                                    {group.roomNumber}
                                </span>
                                <span className="text-[11px] font-semibold text-stone-200 truncate" title={group.subtitle}>
                                    {group.subtitle}
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                                <span
                                    className={`h-2 w-2 rounded-full ${group.hasEstadia
                                        ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]'
                                        : 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                                        }`}
                                    title={group.hasEstadia ? 'Ocupada' : 'Libre'}
                                />
                                <span className="text-[10px] font-bold text-stone-400">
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

                    // Definición cromática armoniosa y agradable de alta gama
                    let styleConfig = {
                        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.92) 0%, rgba(5, 150, 105, 0.96) 100%)',
                        borderColor: 'rgba(52, 211, 153, 0.6)',
                        leftBorderColor: '#10b981',
                        glow: 'rgba(16, 185, 129, 0.35)',
                        statusLabel: 'Reserva',
                        statusPill: 'bg-emerald-950/80 text-emerald-200 border-emerald-400/30',
                        dot: 'bg-emerald-300 shadow-[0_0_6px_#34d399]',
                    };

                    if (isOcupado) {
                        styleConfig = {
                            background: 'linear-gradient(135deg, rgba(225, 29, 72, 0.92) 0%, rgba(159, 18, 57, 0.96) 100%)',
                            borderColor: 'rgba(251, 113, 133, 0.6)',
                            leftBorderColor: '#f43f5e',
                            glow: 'rgba(244, 63, 94, 0.4)',
                            statusLabel: 'En Estadía',
                            statusPill: 'bg-rose-950/90 text-rose-100 border-rose-400/40',
                            dot: 'bg-white shadow-[0_0_8px_#ffffff] animate-pulse',
                        };
                    } else if (isReingreso) {
                        styleConfig = {
                            background: 'linear-gradient(135deg, rgba(147, 51, 234, 0.92) 0%, rgba(107, 33, 168, 0.96) 100%)',
                            borderColor: 'rgba(192, 132, 252, 0.6)',
                            leftBorderColor: '#c084fc',
                            glow: 'rgba(168, 85, 247, 0.4)',
                            statusLabel: 'VIP',
                            statusPill: 'bg-purple-950/90 text-purple-100 border-purple-400/40',
                            dot: 'bg-amber-300 shadow-[0_0_6px_#fcd34d]',
                        };
                    } else if (hasRecojo) {
                        styleConfig = {
                            background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.92) 0%, rgba(3, 105, 161, 0.96) 100%)',
                            borderColor: 'rgba(56, 189, 248, 0.6)',
                            leftBorderColor: '#38bdf8',
                            glow: 'rgba(14, 165, 233, 0.4)',
                            statusLabel: 'Recojo',
                            statusPill: 'bg-sky-950/90 text-sky-100 border-sky-400/40',
                            dot: 'bg-sky-300 shadow-[0_0_6px_#38bdf8]',
                        };
                    } else if (isPendiente) {
                        styleConfig = {
                            background: 'linear-gradient(135deg, rgba(217, 119, 6, 0.92) 0%, rgba(180, 83, 9, 0.96) 100%)',
                            borderColor: 'rgba(251, 191, 36, 0.6)',
                            leftBorderColor: '#f59e0b',
                            glow: 'rgba(245, 158, 11, 0.4)',
                            statusLabel: 'Pendiente',
                            statusPill: 'bg-amber-950/90 text-amber-100 border-amber-400/40',
                            dot: 'bg-amber-300 shadow-[0_0_6px_#fbbf24]',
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
                                    borderRadius: "8px",
                                    color: '#ffffff',
                                    boxShadow: itemContext.selected
                                        ? `0 0 0 2px rgba(255,255,255,0.6), 0 8px 20px -2px ${styleConfig.glow}`
                                        : `0 3px 12px -2px rgba(0,0,0,0.5), 0 0 8px -2px ${styleConfig.glow}`,
                                    backdropFilter: 'blur(8px)',
                                    overflow: 'hidden',
                                },
                                className: `cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:brightness-110 active:scale-[0.99]`,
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
                                        <div className="w-80 rounded-3xl bg-white/4 p-1 ring-1 ring-white/10 shadow-2xl backdrop-blur-3xl">
                                            <div className="rounded-[calc(1.5rem-0.25rem)] bg-stone-950/98 p-4 text-xs text-stone-300 border border-white/5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)] space-y-3">
                                                {/* Header Badge */}
                                                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className={`h-2.5 w-2.5 rounded-full ${styleConfig.dot}`} />
                                                        <span className="text-[10px] font-black uppercase tracking-wider text-stone-200">
                                                            {isOcupado ? 'Estadía Activa (Hospedado)' : isReingreso ? 'Huésped VIP / Reingreso' : isPendiente ? 'Por Confirmar' : hasRecojo ? 'Reserva con Traslado' : 'Reserva Confirmada'}
                                                        </span>
                                                    </div>
                                                    <span className="rounded-full bg-stone-900 border border-amber-500/20 px-2 py-0.5 text-[10px] font-black text-amber-300">
                                                        Hab #{item.numeroHabitacion}
                                                    </span>
                                                </div>

                                                {/* Titular / Cliente */}
                                                <div>
                                                    <p className="text-[9px] uppercase font-bold tracking-widest text-stone-400">
                                                        {isOcupado ? 'Huésped en Habitación' : 'Cliente / Titular'}
                                                    </p>
                                                    <p className="text-sm font-black text-white truncate">{item.title}</p>
                                                </div>

                                                {/* Fechas */}
                                                <div className="space-y-1.5 text-xs bg-white/3 rounded-xl p-2.5 border border-white/5">
                                                    <div className="flex items-center justify-between text-stone-300">
                                                        <span className="flex items-center gap-1 text-stone-400 text-[11px]">
                                                            <CalendarDaysIcon className="h-3.5 w-3.5 text-emerald-400" />
                                                            Entrada:
                                                        </span>
                                                        <span className="font-semibold text-white">
                                                            {format(new Date(item.start_time.toDate()), "dd MMM • hh:mm a", { locale: es })}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center justify-between text-stone-300">
                                                        <span className="flex items-center gap-1 text-stone-400 text-[11px]">
                                                            <CalendarDaysIcon className="h-3.5 w-3.5 text-amber-400" />
                                                            Salida:
                                                        </span>
                                                        <span className="font-semibold text-white">
                                                            {format(new Date(item.end_time.toDate()), "dd MMM • hh:mm a", { locale: es })}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Detalles extra */}
                                                <div className="space-y-1.5 text-[11px]">
                                                    {isOcupado && item.pasajeros ? (
                                                        <div className="flex items-center justify-between text-stone-300">
                                                            <span className="text-stone-400">Huéspedes:</span>
                                                            <span className="font-bold text-white">{item.pasajeros} persona(s)</span>
                                                        </div>
                                                    ) : null}

                                                    {hasRecojo ? (
                                                        <div className="flex items-center justify-between rounded-lg bg-blue-500/10 border border-blue-500/20 px-2 py-1 text-blue-300">
                                                            <span className="flex items-center gap-1">
                                                                <TruckIcon />
                                                                Traslado Programado:
                                                            </span>
                                                            <span className="font-bold">{item.recojo}</span>
                                                        </div>
                                                    ) : null}

                                                    {item.reservante ? (
                                                        <div className="flex items-center justify-between text-stone-400 pt-0.5">
                                                            <span className="flex items-center gap-1">
                                                                <UserIcon className="h-3 w-3" />
                                                                Registrado por:
                                                            </span>
                                                            <span className="text-stone-200 font-medium">{item.reservante}</span>
                                                        </div>
                                                    ) : null}

                                                    {item.observaciones ? (
                                                        <div className="mt-1.5 pt-1.5 border-t border-white/5 text-stone-400 text-[10px] italic">
                                                            "{item.observaciones}"
                                                        </div>
                                                    ) : null}
                                                </div>

                                                {item.isReserva ? (
                                                    <div className="pt-2 border-t border-white/10 text-center">
                                                        <span className="text-[10px] text-amber-300 font-bold uppercase tracking-wider">
                                                            ✦ Clic para editar reserva
                                                        </span>
                                                    </div>
                                                ) : null}
                                            </div>
                                        </div>
                                    }
                                >
                                    <div className="flex items-center gap-1.5 w-full h-full min-w-0 pr-1 select-none">
                                        {/* Status Chip Indicator */}
                                        <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider shrink-0 border shadow-sm ${styleConfig.statusPill}`}>
                                            <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${styleConfig.dot}`} />
                                            <span>{styleConfig.statusLabel}</span>
                                        </span>

                                        {/* Recojo badge if applicable */}
                                        {hasRecojo && (
                                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-950/90 border border-sky-400/40 text-[9px] font-black text-sky-200 shrink-0">
                                                <TruckIcon size={11} />
                                                {item.recojo && <span className="text-[8px] font-bold">{item.recojo}</span>}
                                            </span>
                                        )}

                                        {/* Title / Guest Name */}
                                        <span className="text-xs font-black truncate text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] tracking-wide">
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
                                    className="flex items-center justify-between px-3.5 py-2.5 bg-stone-950 border-b border-r border-white/10"
                                >
                                    <div className="flex items-center gap-1.5">
                                        <SparklesIcon className="h-3.5 w-3.5 text-lime-300" />
                                        <span className="font-extrabold text-[10px] uppercase tracking-[0.2em] text-stone-300">
                                            Habitación
                                        </span>
                                    </div>
                                    <span className="rounded-full bg-stone-900 border border-lime-500/20 px-2 py-0.5 text-[10px] font-black text-lime-300">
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
                            backgroundColor: '#38bdf8',
                            boxShadow: '0 0 12px 2px rgba(56, 189, 248, 0.8), 0 0 4px 1px rgba(96, 165, 250, 0.9)',
                            width: '2px',
                            zIndex: 40,
                            pointerEvents: 'none' as const,
                        };
                        return (
                            <div style={customStyles}>
                                <div className="absolute -top-1 left-1/2 -translate-x-1/2 flex items-center justify-center">
                                    <span className="rounded-full bg-sky-500/90 text-white text-[9px] font-black px-2 py-0.5 shadow-[0_0_12px_#38bdf8] uppercase tracking-wider select-none border border-sky-300/40">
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
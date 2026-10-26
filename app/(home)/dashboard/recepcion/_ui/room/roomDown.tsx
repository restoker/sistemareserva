'use client';

import { Habitacion, Producto, Reserva, TipoPago } from '@/interfaces';
import { crearExtraAction } from '@/server/actions/hospedaje/crear-extra-action';
import { changeStateRoomAction } from '@/server/actions/change-state-room-action';
import { crearExtraSchema } from '@/types/crear-extra-schema';
import {
    addToast,
    Button,
    Card,
    CardBody,
    Chip,
    cn,
    Modal,
    ModalBody,
    ModalContent,
    ModalFooter,
    ModalHeader,
    NumberInput,
    Select,
    SelectItem,
    useDisclosure,
} from '@heroui/react';
import {
    Combobox,
    ComboboxButton,
    ComboboxInput,
    ComboboxOption,
    ComboboxOptions,
} from '@headlessui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Icon } from '@iconify/react';
import { useAction } from 'next-safe-action/hooks';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React, { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import MaintainButton from '../MaintainButton';
import {
    InformationCircleIcon,
    UserCircleIcon,
    SparklesIcon,
    WrenchScrewdriverIcon,
    CalendarDaysIcon,
    ClockIcon,
    ShoppingBagIcon,
    PlusIcon,
    XMarkIcon,
    CheckCircleIcon,
    ChevronUpDownIcon,
} from '@heroicons/react/24/outline';
import { format, formatDistance } from 'date-fns';
import { es } from 'date-fns/locale';
import { TruckIcon } from './IconRecojo';

interface IProps {
    room: Habitacion & {
        estadias?: Array<{
            id: string;
            fechaEntrada: Date;
            fechaSalida: Date;
            huespedes?: Array<{ nombreCompleto: string }>;
            huesped?: { nombreCompleto?: string };
        }>;
    };
    productos: Producto[];
    reserva: Reserva & {
        clienteReservante?: { nombreCompleto?: string };
    };
    tiposDePago: TipoPago[];
    reservadasHoy?: number[];
    reservasIdWithRoom?: { room: number; id: string }[];
}

const RoomDown = ({
    room,
    productos,
    reserva,
    tiposDePago,
    reservadasHoy,
    reservasIdWithRoom,
}: IProps) => {
    const [isExtraOpen, setIsExtraOpen] = useState<boolean>(false);
    const [productoQuery, setProductoQuery] = useState('');
    const { isOpen: isDetailOpen, onOpen: onOpenDetail, onClose: onCloseDetail } = useDisclosure();
    const router = useRouter();

    const handleCloseExtra = () => {
        setIsExtraOpen(false);
        setProductoQuery('');
        form.reset();
    };

    const isReservadaHoy = useMemo(() => {
        if (room.estado === 'ocupado') return false;
        if (reservadasHoy?.includes(room.numero)) return true;
        return Boolean(reserva && reserva.id);
    }, [reservadasHoy, room.numero, room.estado, reserva]);

    const activeReservaId = useMemo(() => {
        if (reserva?.id) return reserva.id;
        return reservasIdWithRoom?.find((r) => r.room === room.numero)?.id;
    }, [reserva, reservasIdWithRoom, room.numero]);

    // Filtered products for combobox
    const filteredProductos = useMemo(() => {
        if (!productoQuery.trim()) return productos;
        const q = productoQuery.toLowerCase().trim();
        return productos.filter((p) => p.nombre.toLowerCase().includes(q));
    }, [productos, productoQuery]);

    // Action to create extra consumption
    const { execute: executeExtra, status: extraStatus } = useAction(crearExtraAction, {
        onSuccess: ({ data }) => {
            if (data?.ok) {
                addToast({
                    title: 'Consumo registrado',
                    description: data.msg || 'El extra se agregó correctamente a la habitación.',
                    color: 'success',
                });
                handleCloseExtra();
            } else if (data && !data.ok) {
                addToast({
                    title: 'Error al registrar',
                    description: data.msg || 'No se pudo registrar el extra',
                    color: 'danger',
                });
            }
        },
        onError: () => {
            addToast({
                title: 'Error de servidor',
                description: 'Ocurrió un error al procesar el extra.',
                color: 'danger',
            });
        },
    });

    // Action to quickly transition room state directly from card
    const { execute: executeQuickState, status: quickStateStatus } = useAction(changeStateRoomAction, {
        onSuccess: ({ data }) => {
            if (data?.ok) {
                addToast({
                    title: 'Estado actualizado',
                    description: data.msg || 'La habitación ahora está disponible',
                    color: 'success',
                });
            }
        },
    });

    const form = useForm<z.infer<typeof crearExtraSchema>>({
        resolver: zodResolver(crearExtraSchema),
        defaultValues: {
            habitacionId: room.id,
            cantidad: 1,
            tipoPagoId: '',
            tipoComprobanteId: 0,
            productoId: '',
        },
    });

    const selectedProductoId = form.watch('productoId');
    const cantidad = form.watch('cantidad') || 0;

    const selectedProducto = useMemo(() => {
        return productos.find((p) => p.id === selectedProductoId);
    }, [productos, selectedProductoId]);

    const priceUnit = selectedProducto ? (selectedProducto.precioTurista ?? selectedProducto.precioVenta ?? 0) : 0;
    const totalAmount = selectedProducto && cantidad > 0 ? priceUnit * cantidad : 0;

    const onSubmitExtra = (data: z.infer<typeof crearExtraSchema>) => {
        executeExtra(data);
    };

    // Stay and guest details if occupied
    const activeEstadia = room.estadias?.[0];
    const guestName = activeEstadia?.huespedes?.[0]?.nombreCompleto || activeEstadia?.huesped?.nombreCompleto || 'Huésped en habitación';

    // Status pill config
    const getStatusPill = () => {
        if (room.estado === 'ocupado') {
            return (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-950/70 text-rose-300 border border-rose-800/80">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                    Ocupada
                </span>
            );
        }

        if (isReservadaHoy) {
            return (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-950/70 text-amber-300 border border-amber-800/80">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                    Reserva Hoy
                </span>
            );
        }

        switch (room.estado) {
            case 'libre':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-950/70 text-emerald-300 border border-emerald-800/80">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                        Disponible
                    </span>
                );
            case 'limpieza':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-sky-950/70 text-sky-300 border border-sky-800/80">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" />
                        Limpieza
                    </span>
                );
            case 'mantenimiento':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-orange-950/70 text-orange-300 border border-orange-800/80">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-400 shrink-0" />
                        Mantenimiento
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-stone-800 text-stone-300 border border-stone-700">
                        {room.estado}
                    </span>
                );
        }
    };

    return (
        <>
            <Card
                className={cn(
                    'w-full bg-stone-900 border border-stone-800 hover:border-stone-700 transition-colors rounded-xl shadow-sm flex flex-col justify-between overflow-hidden',
                    {
                        'border-t-2 border-t-emerald-500': room.estado === 'libre' && !isReservadaHoy,
                        'border-t-2 border-t-amber-500': isReservadaHoy,
                        'border-t-2 border-t-rose-500': room.estado === 'ocupado',
                        'border-t-2 border-t-sky-500': room.estado === 'limpieza',
                        'border-t-2 border-t-orange-500': room.estado === 'mantenimiento',
                    }
                )}
            >
                {/* 1. Header Row */}
                <div className="p-3.5 pb-2.5 flex items-center justify-between gap-2 border-b border-stone-800/60 bg-stone-900/90">
                    <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono text-base font-bold text-stone-100 tracking-tight shrink-0">
                            N° {room.numero}
                        </span>
                        <span className="text-xs text-stone-400 truncate font-normal">
                            {room.tipoHabitacion?.nombre || 'Habitación'}
                        </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                        {getStatusPill()}
                        <button
                            type="button"
                            onClick={onOpenDetail}
                            aria-label="Ver detalles de habitación"
                            className="p-1 rounded-md text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors"
                        >
                            <InformationCircleIcon className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* 2. Media & Main Content */}
                <CardBody className="p-3.5 space-y-3">
                    {/* Visual Photo Box */}
                    <div className="relative h-32 w-full rounded-lg overflow-hidden bg-stone-950 border border-stone-800/80">
                        <Image
                            src={room.tipoHabitacion?.imagen || '/img/room-nobg.png'}
                            alt={`Habitación ${room.numero}`}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-102"
                            priority={room.numero <= 104}
                        />

                        {/* Top Gradient Overlay */}
                        <div className="absolute inset-0 bg-linear-to-t from-stone-950/80 via-transparent to-black/20" />

                        {/* Price Tag & Capacity Overlay */}
                        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-xs">
                            <span className="bg-stone-950/90 text-stone-200 border border-stone-800 px-2 py-0.5 rounded text-[11px] font-semibold tabular-nums">
                                S/ {room.precio.toFixed(2)} <span className="text-[10px] font-normal text-stone-400">/ noche</span>
                            </span>

                            <span className="bg-stone-950/90 text-stone-300 border border-stone-800 px-2 py-0.5 rounded text-[10px] font-medium">
                                {room.capacidad} {room.capacidad === 1 ? 'persona' : 'personas'}
                            </span>
                        </div>
                    </div>

                    {/* Operational Context Area */}
                    {room.estado === 'ocupado' && activeEstadia && (
                        <div className="p-2.5 rounded-lg bg-stone-950/80 border border-stone-800/80 space-y-1.5">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-200">
                                <UserCircleIcon className="w-4 h-4 text-stone-400 shrink-0" />
                                <span className="truncate">{guestName}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-stone-800/60 text-stone-400 tabular-nums">
                                <div>
                                    <span className="text-stone-500 block text-[10px]">Entrada</span>
                                    <span className="text-stone-300 font-medium">
                                        {format(new Date(activeEstadia.fechaEntrada), 'dd/MM/yyyy')}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-stone-500 block text-[10px]">Salida</span>
                                    <span className="text-stone-300 font-medium">
                                        {format(new Date(activeEstadia.fechaSalida), 'dd/MM/yyyy')}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {isReservadaHoy && (
                        <div className="p-2.5 rounded-lg bg-amber-950/30 border border-amber-900/40 space-y-1 text-xs">
                            <div className="flex items-center justify-between text-amber-200 font-semibold">
                                <span className="flex items-center gap-1.5">
                                    <ClockIcon className="w-3.5 h-3.5 text-amber-400" />
                                    Llegada programada
                                </span>
                                {reserva?.precioRecojo && reserva.precioRecojo > 0 ? (
                                    <span className="inline-flex items-center gap-1 text-[10px] bg-amber-900/40 text-amber-300 px-1.5 py-0.5 rounded border border-amber-800/50">
                                        <TruckIcon className="w-3.5 h-3.5 inline text-amber-400" size={14} />
                                        Traslado
                                    </span>
                                ) : null}
                            </div>
                            <p className="text-[11px] text-stone-300 truncate">
                                {reserva?.clienteReservante?.nombreCompleto || 'Cliente con reserva'}
                            </p>
                            {reserva?.horaRecojo && (
                                <p className="text-[11px] text-amber-400/90 font-medium tabular-nums">
                                    Hora: {format(new Date(reserva.horaRecojo), 'hh:mm a')}
                                </p>
                            )}
                        </div>
                    )}

                    {room.estado === 'limpieza' && (
                        <div className="p-2.5 rounded-lg bg-sky-950/30 border border-sky-900/40 flex items-center justify-between text-xs text-sky-200">
                            <span className="flex items-center gap-1.5">
                                <SparklesIcon className="w-4 h-4 text-sky-400 shrink-0" />
                                En proceso de aseo
                            </span>
                            <Button
                                size="sm"
                                variant="flat"
                                isLoading={quickStateStatus === 'executing'}
                                onPress={() => executeQuickState({ idRoom: room.id, estado: 'libre' })}
                                className="h-7 text-[11px] font-semibold bg-sky-500/20 text-sky-300 hover:bg-sky-500/30 border border-sky-500/30 rounded-md"
                            >
                                Marcar lista
                            </Button>
                        </div>
                    )}

                    {room.estado === 'mantenimiento' && (
                        <div className="p-2.5 rounded-lg bg-orange-950/30 border border-orange-900/40 flex items-center justify-between text-xs text-orange-200">
                            <span className="flex items-center gap-1.5">
                                <WrenchScrewdriverIcon className="w-4 h-4 text-orange-400 shrink-0" />
                                En reparación técnica
                            </span>
                            <Button
                                size="sm"
                                variant="flat"
                                isLoading={quickStateStatus === 'executing'}
                                onPress={() => executeQuickState({ idRoom: room.id, estado: 'libre' })}
                                className="h-7 text-[11px] font-semibold bg-orange-500/20 text-orange-300 hover:bg-orange-500/30 border border-orange-500/30 rounded-md"
                            >
                                Reparada
                            </Button>
                        </div>
                    )}

                    {room.estado === 'libre' && !isReservadaHoy && (
                        <div className="p-2 rounded-lg bg-stone-950/50 border border-stone-800/60 flex items-center justify-between text-[11px] text-stone-400">
                            <span>Lista para check-in directo</span>
                            <span className="text-emerald-400 font-medium">100% limpia</span>
                        </div>
                    )}
                </CardBody>

                {/* 3. Action Footer (Always stable, no layout jumps) */}
                <div className="p-3 border-t border-stone-800 bg-stone-950/60 shrink-0">
                    <div className="flex items-center gap-2">
                        {/* Primary state-dependent button */}
                        {room.estado === 'libre' && (
                            isReservadaHoy ? (
                                <Button
                                    fullWidth
                                    className="h-9 bg-amber-400 hover:bg-amber-300 text-stone-950 font-semibold text-xs rounded-lg transition-colors flex-1"
                                    onPress={() => {
                                        if (!activeReservaId) return;
                                        router.push(`/dashboard/recepcion/reservado?roomId=${room.id}&reservaId=${activeReservaId}`);
                                    }}
                                >
                                    Tomar Reserva
                                </Button>
                            ) : (
                                <Button
                                    fullWidth
                                    className="h-9 bg-stone-100 hover:bg-white text-stone-950 font-semibold text-xs rounded-lg transition-colors flex-1"
                                    onPress={() => {
                                        router.push(`/dashboard/recepcion/new?roomId=${room.id}`);
                                    }}
                                >
                                    Hospedar
                                </Button>
                            )
                        )}

                        {room.estado === 'ocupado' && (
                            <>
                                <Button
                                    className="h-9 bg-stone-100 hover:bg-white text-stone-950 font-semibold text-xs rounded-lg transition-colors flex-1"
                                    onPress={() => {
                                        router.push(`/dashboard/recepcion/ocupado/${room.id}`);
                                    }}
                                >
                                    Ver Cuenta
                                </Button>
                                <Button
                                    size="sm"
                                    variant="bordered"
                                    className="h-9 border-stone-800 hover:border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-200 text-xs rounded-lg px-2.5"
                                    onPress={() => setIsExtraOpen(true)}
                                >
                                    <PlusIcon className="w-3.5 h-3.5 mr-1" />
                                    Extra
                                </Button>
                            </>
                        )}

                        {room.estado === 'limpieza' && (
                            <Button
                                fullWidth
                                className="h-9 bg-stone-100 hover:bg-white text-stone-950 font-semibold text-xs rounded-lg transition-colors flex-1"
                                isLoading={quickStateStatus === 'executing'}
                                onPress={() => executeQuickState({ idRoom: room.id, estado: 'libre' })}
                            >
                                Marcar Lista
                            </Button>
                        )}

                        {room.estado === 'mantenimiento' && (
                            <Button
                                fullWidth
                                className="h-9 bg-stone-100 hover:bg-white text-stone-950 font-semibold text-xs rounded-lg transition-colors flex-1"
                                isLoading={quickStateStatus === 'executing'}
                                onPress={() => executeQuickState({ idRoom: room.id, estado: 'libre' })}
                            >
                                Finalizar Mantenimiento
                            </Button>
                        )}

                        {/* Maintain dropdown (except if occupied) */}
                        {room.estado !== 'ocupado' && (
                            <MaintainButton
                                idRoom={room.id}
                                estado={room.estado as 'libre' | 'limpieza' | 'mantenimiento'}
                            />
                        )}
                    </div>
                </div>

                {/* 4. Extra Consumption Full-Card Overlay (Zero layout shift on open/close) */}
                {isExtraOpen && (
                    <div className="absolute inset-0 z-30 bg-stone-950 p-3.5 flex flex-col justify-between overflow-y-auto animate-in fade-in duration-150">
                        {/* Overlay Header */}
                        <div className="flex items-center justify-between pb-2 border-b border-stone-800 shrink-0">
                            <div className="flex items-center gap-2 min-w-0">
                                <ShoppingBagIcon className="w-4 h-4 text-stone-300 shrink-0" />
                                <span className="text-xs font-semibold text-stone-100 truncate">
                                    Cargar Consumo • Hab. {room.numero}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={handleCloseExtra}
                                aria-label="Cerrar formulario de consumo"
                                className="p-1 rounded-md text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors shrink-0"
                            >
                                <XMarkIcon className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Form Body */}
                        <form onSubmit={form.handleSubmit(onSubmitExtra)} className="flex-1 flex flex-col justify-between pt-2 space-y-2.5 min-h-0">
                            <div className="space-y-2.5 overflow-y-auto pr-0.5">
                                {/* Producto Selection */}
                                <Controller
                                    control={form.control}
                                    name="productoId"
                                    render={({ field: { value, onChange } }) => {
                                        const currentSelected = productos.find((p) => p.id === value) || null;
                                        return (
                                            <div className="space-y-1">
                                                <Combobox
                                                    value={currentSelected}
                                                    onChange={(val: Producto | null) => {
                                                        onChange(val ? val.id : '');
                                                    }}
                                                    onClose={() => setProductoQuery('')}
                                                >
                                                    <div className="relative">
                                                        <ComboboxInput
                                                            className="w-full bg-stone-900 border border-stone-800 hover:border-stone-700 focus:border-stone-600 rounded-lg pl-3 pr-14 py-2 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-hidden transition-colors"
                                                            displayValue={(item: Producto | null) => item?.nombre || ''}
                                                            onChange={(e) => setProductoQuery(e.target.value)}
                                                            placeholder="Buscar producto o snack..."
                                                        />
                                                        <div className="absolute inset-y-0 right-0 flex items-center pr-2 gap-0.5">
                                                            {value ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        onChange('');
                                                                        setProductoQuery('');
                                                                    }}
                                                                    className="p-0.5 rounded text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors cursor-pointer"
                                                                    title="Quitar producto"
                                                                >
                                                                    <XMarkIcon className="w-3.5 h-3.5" />
                                                                </button>
                                                            ) : null}
                                                            <ComboboxButton className="p-0.5 rounded text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors cursor-pointer">
                                                                <ChevronUpDownIcon className="w-4 h-4" />
                                                            </ComboboxButton>
                                                        </div>
                                                    </div>

                                                    <ComboboxOptions
                                                        anchor={{ to: 'bottom start', gap: 4 }}
                                                        transition
                                                        className="z-50 w-[var(--input-width)] min-w-[260px] max-h-52 overflow-y-auto rounded-lg bg-stone-950 border border-stone-800 p-1 shadow-2xl focus:outline-hidden transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0"
                                                    >
                                                        {filteredProductos.length === 0 ? (
                                                            <div className="px-3 py-2 text-xs text-stone-500 italic">
                                                                No se encontraron productos
                                                            </div>
                                                        ) : (
                                                            filteredProductos.map((p) => {
                                                                const price = p.precioTurista ?? p.precioVenta ?? 0;
                                                                const isOutOfStock = p.stock <= 0;
                                                                return (
                                                                    <ComboboxOption
                                                                        key={p.id}
                                                                        value={p}
                                                                        disabled={isOutOfStock}
                                                                        className={cn(
                                                                            'flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs cursor-pointer select-none transition-colors',
                                                                            'data-focus:bg-stone-900 data-focus:text-white text-stone-200',
                                                                            isOutOfStock && 'opacity-40 cursor-not-allowed'
                                                                        )}
                                                                    >
                                                                        <div className="flex items-center gap-2 min-w-0 flex-1">
                                                                            <span className="font-medium truncate">{p.nombre}</span>
                                                                        </div>
                                                                        <div className="flex items-center gap-1.5 tabular-nums shrink-0 ml-2">
                                                                            <span className="text-stone-100 font-semibold">
                                                                                S/ {price.toFixed(2)}
                                                                            </span>
                                                                            <span
                                                                                className={cn(
                                                                                    'text-[10px]',
                                                                                    isOutOfStock
                                                                                        ? 'text-rose-400 font-medium'
                                                                                        : 'text-stone-400'
                                                                                )}
                                                                            >
                                                                                ({p.stock} ud)
                                                                            </span>
                                                                        </div>
                                                                    </ComboboxOption>
                                                                );
                                                            })
                                                        )}
                                                    </ComboboxOptions>
                                                </Combobox>
                                                {form.formState.errors.productoId && (
                                                    <p className="text-rose-400 text-[10px]">
                                                        {form.formState.errors.productoId.message}
                                                    </p>
                                                )}
                                            </div>
                                        );
                                    }}
                                />

                                {/* Cantidad and Quick Stepper */}
                                <Controller
                                    control={form.control}
                                    name="cantidad"
                                    render={({ field: { value, onChange } }) => (
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1">
                                                <NumberInput
                                                    aria-label="Cantidad"
                                                    value={value}
                                                    min={1}
                                                    max={selectedProducto ? selectedProducto.stock : 999}
                                                    onChange={(val) => onChange(Number(val))}
                                                    variant="bordered"
                                                    isWheelDisabled
                                                    placeholder="1"
                                                    classNames={{
                                                        inputWrapper: 'bg-stone-900 border-stone-800 hover:border-stone-700 min-h-9 h-9',
                                                        input: 'text-stone-100 text-xs font-semibold tabular-nums',
                                                    }}
                                                />
                                            </div>
                                            <div className="flex items-center gap-1 shrink-0">
                                                {[1, 2, 3, 5].map((q) => (
                                                    <button
                                                        key={q}
                                                        type="button"
                                                        onClick={() => onChange(q)}
                                                        className={cn(
                                                            'px-2 py-1.5 rounded text-xs font-medium border transition-colors',
                                                            value === q
                                                                ? 'bg-stone-100 text-stone-950 border-stone-100'
                                                                : 'bg-stone-900 text-stone-400 border-stone-800 hover:border-stone-700 hover:text-stone-200'
                                                        )}
                                                    >
                                                        +{q}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                />

                                {/* Método de Pago */}
                                <Controller
                                    control={form.control}
                                    name="tipoPagoId"
                                    render={({ field: { value, onChange } }) => (
                                        <Select
                                            aria-label="Método de pago"
                                            className="w-full"
                                            items={tiposDePago}
                                            placeholder="Método de pago"
                                            variant="bordered"
                                            disableAnimation
                                            selectedKeys={value ? [String(value)] : []}
                                            onSelectionChange={(keys) => {
                                                const selected = Array.from(keys)[0];
                                                onChange(selected ? String(selected) : '');
                                            }}
                                            classNames={{
                                                trigger: '!bg-stone-900 border-stone-800 hover:border-stone-700 min-h-9 h-9 text-xs text-stone-200',
                                                value: 'text-stone-200 text-xs',
                                            }}
                                            popoverProps={{
                                                disableAnimation: true,
                                                classNames: {
                                                    content: 'bg-stone-950 border border-stone-800 text-stone-100 shadow-2xl p-1',
                                                },
                                            }}
                                            listboxProps={{
                                                itemClasses: {
                                                    base: 'data-[hover=true]:!bg-stone-900 data-[selected=true]:!bg-stone-800 bg-stone-950 text-stone-200 rounded-lg text-xs py-2',
                                                },
                                            }}
                                        >
                                            {(pago) => (
                                                <SelectItem key={pago.id} textValue={pago.nombre}>
                                                    <span className="text-xs text-stone-200 font-medium">{pago.nombre}</span>
                                                </SelectItem>
                                            )}
                                        </Select>
                                    )}
                                />
                            </div>

                            {/* Total and Actions at bottom of overlay */}
                            <div className="pt-2 border-t border-stone-800 shrink-0 space-y-2">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-stone-400">Total a cargar:</span>
                                    <span className="font-semibold text-stone-100 tabular-nums">
                                        S/ {totalAmount.toFixed(2)}
                                    </span>
                                </div>

                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="bordered"
                                        className="border-stone-800 text-stone-400 hover:text-white text-xs h-9 px-3"
                                        onPress={handleCloseExtra}
                                    >
                                        Cancelar
                                    </Button>
                                    <Button
                                        type="submit"
                                        size="sm"
                                        isLoading={extraStatus === 'executing'}
                                        isDisabled={!selectedProducto || (selectedProducto && selectedProducto.stock < cantidad)}
                                        className="flex-1 bg-stone-100 hover:bg-white text-stone-950 font-semibold text-xs h-9 rounded-lg transition-colors"
                                    >
                                        Confirmar Cargo
                                    </Button>
                                </div>
                            </div>
                        </form>
                    </div>
                )}
            </Card>

            {/* Room Details Modal */}
            <Modal
                isOpen={isDetailOpen}
                onClose={onCloseDetail}
                size="lg"
                scrollBehavior="inside"
                classNames={{
                    base: 'bg-stone-950 border border-stone-800 text-stone-100 rounded-2xl shadow-2xl overflow-hidden',
                    header: 'border-b border-stone-800 p-5 bg-stone-950',
                    body: 'p-6 space-y-5 bg-stone-950',
                    footer: 'border-t border-stone-800 p-4 bg-stone-950',
                    closeButton: 'hover:bg-stone-800 text-stone-400 hover:text-white rounded-lg p-2 text-base top-4 right-4',
                }}
            >
                <ModalContent>
                    {() => (
                        <>
                            <ModalHeader className="flex items-center justify-between">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-xl font-bold text-stone-100 font-mono">
                                            Habitación {room.numero}
                                        </h2>
                                        {getStatusPill()}
                                    </div>
                                    <p className="text-xs text-stone-400 mt-0.5">
                                        {room.tipoHabitacion?.nombre || 'Categoría Estándar'} • Nivel {room.nivel || 1}
                                    </p>
                                </div>
                            </ModalHeader>

                            <ModalBody className="space-y-4">
                                {/* Visual Preview */}
                                <div className="relative h-44 w-full rounded-xl overflow-hidden border border-stone-800 bg-stone-900">
                                    <Image
                                        src={room.tipoHabitacion?.imagen || '/img/room-nobg.png'}
                                        alt={room.tipoHabitacion?.nombre || 'Habitación'}
                                        fill
                                        className="object-cover"
                                    />
                                    <div className="absolute inset-0 bg-linear-to-t from-stone-950 via-stone-950/30 to-transparent" />
                                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                                        <span className="text-xs text-stone-300 font-medium bg-stone-950/80 px-2.5 py-1 rounded border border-stone-800">
                                            Capacidad: {room.capacidad} persona(s)
                                        </span>
                                        <span className="text-base font-semibold text-stone-100 bg-stone-950/80 px-2.5 py-1 rounded border border-stone-800 tabular-nums">
                                            S/ {room.precio.toFixed(2)} <span className="text-xs text-stone-400 font-normal">/ noche</span>
                                        </span>
                                    </div>
                                </div>

                                {/* Spec Summary Well */}
                                <div className="grid grid-cols-3 gap-2.5 text-xs">
                                    <div className="p-3 rounded-lg bg-stone-900 border border-stone-800">
                                        <span className="text-stone-500 block text-[11px] mb-0.5">Tarifa Base</span>
                                        <span className="font-semibold text-stone-200 tabular-nums">
                                            S/ {room.precio.toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="p-3 rounded-lg bg-stone-900 border border-stone-800">
                                        <span className="text-stone-500 block text-[11px] mb-0.5">Categoría</span>
                                        <span className="font-semibold text-stone-200 truncate block">
                                            {room.tipoHabitacion?.nombre || 'Estándar'}
                                        </span>
                                    </div>
                                    <div className="p-3 rounded-lg bg-stone-900 border border-stone-800">
                                        <span className="text-stone-500 block text-[11px] mb-0.5">Estado Actual</span>
                                        <span className="font-semibold text-stone-200 capitalize">
                                            {room.estado}
                                        </span>
                                    </div>
                                </div>

                                {/* Active Stay Information if Occupied */}
                                {room.estado === 'ocupado' && activeEstadia && (
                                    <div className="p-3.5 rounded-lg bg-stone-900 border border-stone-800 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <UserCircleIcon className="w-5 h-5 text-stone-400" />
                                                <span className="text-xs font-semibold text-stone-200">{guestName}</span>
                                            </div>
                                            <span className="text-[11px] text-stone-400 tabular-nums">
                                                Estadía activa
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-stone-800 text-xs tabular-nums">
                                            <div>
                                                <span className="text-stone-500 block text-[11px]">Fecha de Entrada</span>
                                                <span className="text-stone-200 font-medium">
                                                    {format(new Date(activeEstadia.fechaEntrada), "dd 'de' MMMM • hh:mm a", { locale: es })}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-stone-500 block text-[11px]">Fecha de Salida</span>
                                                <span className="text-stone-200 font-medium">
                                                    {format(new Date(activeEstadia.fechaSalida), "dd 'de' MMMM • hh:mm a", { locale: es })}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Room Description */}
                                {room.descripcion && (
                                    <div className="p-3 rounded-lg bg-stone-900/60 border border-stone-800 space-y-1">
                                        <span className="text-[11px] font-medium text-stone-400">Descripción</span>
                                        <p className="text-xs text-stone-300 leading-relaxed">{room.descripcion}</p>
                                    </div>
                                )}

                                {/* Amenities List */}
                                <div className="space-y-2">
                                    <span className="text-xs font-semibold text-stone-300">Servicios y Amenidades</span>
                                    {room.amenitiesHabitacion && room.amenitiesHabitacion.length > 0 ? (
                                        <div className="flex gap-1.5 flex-wrap">
                                            {room.amenitiesHabitacion.map((amenity) => (
                                                <span
                                                    key={amenity.id}
                                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs bg-stone-900 border border-stone-800 text-stone-300"
                                                >
                                                    <CheckCircleIcon className="w-3.5 h-3.5 text-stone-400" />
                                                    {amenity.amenities?.nombre || ''}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-stone-500 italic">No hay amenidades especificadas</p>
                                    )}
                                </div>
                            </ModalBody>

                            <ModalFooter>
                                <Button
                                    size="sm"
                                    variant="bordered"
                                    className="border-stone-800 text-stone-300 hover:text-white text-xs h-9 px-4 rounded-lg"
                                    onPress={onCloseDetail}
                                >
                                    Cerrar
                                </Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </>
    );
};

export default RoomDown;
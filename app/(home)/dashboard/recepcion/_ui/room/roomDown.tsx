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
    ClockIcon,
    ShoppingBagIcon,
    PlusIcon,
    XMarkIcon,
    CheckCircleIcon,
    ChevronUpDownIcon,
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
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

    // Status pill config (light semantic pairs >= 4.5:1)
    const getStatusPill = () => {
        if (room.estado === 'ocupado') {
            return (
                <span className="inline-flex flex-none whitespace-nowrap items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-rose-50 text-rose-950 border border-rose-200">
                    <span className="size-1.5 rounded-full bg-rose-600 shrink-0" aria-hidden="true" />
                    Ocupada
                </span>
            );
        }

        if (isReservadaHoy) {
            return (
                <span className="inline-flex flex-none whitespace-nowrap items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-900 border border-amber-200">
                    <span className="size-1.5 rounded-full bg-amber-600 shrink-0" aria-hidden="true" />
                    Reserva hoy
                </span>
            );
        }

        switch (room.estado) {
            case 'libre':
                return (
                    <span className="inline-flex flex-none whitespace-nowrap items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-950 border border-emerald-200">
                        <span className="size-1.5 rounded-full bg-emerald-600 shrink-0" aria-hidden="true" />
                        Disponible
                    </span>
                );
            case 'limpieza':
                return (
                    <span className="inline-flex flex-none whitespace-nowrap items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-sky-50 text-sky-950 border border-sky-200">
                        <span className="size-1.5 rounded-full bg-sky-600 shrink-0" aria-hidden="true" />
                        Limpieza
                    </span>
                );
            case 'mantenimiento':
                return (
                    <span className="inline-flex flex-none whitespace-nowrap items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-orange-50 text-orange-950 border border-orange-200">
                        <span className="size-1.5 rounded-full bg-orange-600 shrink-0" aria-hidden="true" />
                        Mantenimiento
                    </span>
                );
            default:
                return (
                    <span className="inline-flex flex-none whitespace-nowrap items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-zinc-100 text-zinc-800 border border-zinc-200">
                        {room.estado}
                    </span>
                );
        }
    };

    return (
        <>
            <Card
                shadow="none"
                className="relative w-full h-full bg-white border border-zinc-200 hover:border-zinc-300 transition-colors rounded-lg flex flex-col justify-between overflow-hidden"
            >
                {/* 1. Header Row */}
                <div className="px-3.5 py-3 flex items-center justify-between gap-2 border-b border-zinc-200 bg-white">
                    <div className="flex items-baseline gap-2 min-w-0">
                        <span className="text-base font-semibold text-zinc-950 tracking-tight tabular-nums shrink-0">
                            N° {room.numero}
                        </span>
                        <span className="text-xs text-zinc-600 truncate">
                            {room.tipoHabitacion?.nombre || 'Habitación'}
                        </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                        {getStatusPill()}
                        <button
                            type="button"
                            onClick={onOpenDetail}
                            aria-label={`Ver detalles de habitación ${room.numero}`}
                            className="p-1 rounded-md text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                        >
                            <InformationCircleIcon className="size-4" aria-hidden="true" />
                        </button>
                    </div>
                </div>

                {/* 2. Media & Operational Context */}
                <CardBody className="p-3.5 space-y-3 flex-1">
                    {/* Clean Room Photo */}
                    <div className="relative h-32 w-full rounded-md overflow-hidden bg-zinc-100 border border-zinc-200">
                        <Image
                            src={room.tipoHabitacion?.imagen || '/img/room-nobg.png'}
                            alt={`Habitación ${room.numero}`}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                            className="object-cover"
                            priority={room.numero <= 104}
                        />
                    </div>

                    {/* Rate & Capacity Metadata Line */}
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-semibold text-zinc-950 tabular-nums">
                            S/{room.precio.toFixed(2)}{' '}
                            <span className="font-normal text-zinc-600">/ noche</span>
                        </span>
                        <span className="text-zinc-600 tabular-nums">
                            {room.capacidad} {room.capacidad === 1 ? 'persona' : 'personas'}
                        </span>
                    </div>

                    {/* Operational Context Area */}
                    {room.estado === 'ocupado' && activeEstadia && (
                        <div className="p-2.5 rounded-md bg-zinc-50 border border-zinc-200 space-y-2">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-950">
                                <UserCircleIcon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
                                <span className="truncate">{guestName}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-zinc-200 tabular-nums">
                                <div>
                                    <span className="text-zinc-600 block">Entrada</span>
                                    <span className="text-zinc-950 font-medium">
                                        {format(new Date(activeEstadia.fechaEntrada), 'dd/MM/yyyy')}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-zinc-600 block">Salida</span>
                                    <span className="text-zinc-950 font-medium">
                                        {format(new Date(activeEstadia.fechaSalida), 'dd/MM/yyyy')}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {isReservadaHoy && (
                        <div className="p-2.5 rounded-md bg-amber-50/70 border border-amber-200 space-y-1 text-xs">
                            <div className="flex items-center justify-between gap-2 text-amber-950 font-semibold">
                                <span className="flex items-center gap-1.5">
                                    <ClockIcon className="size-3.5 text-amber-700 shrink-0" aria-hidden="true" />
                                    Llegada programada
                                </span>
                                {reserva?.precioRecojo && reserva.precioRecojo > 0 ? (
                                    <span className="inline-flex items-center gap-1 text-xs bg-white text-amber-900 px-1.5 py-0.5 rounded border border-amber-200">
                                        <TruckIcon className="size-3.5 inline text-amber-700" size={14} />
                                        Traslado
                                    </span>
                                ) : null}
                            </div>
                            <p className="text-xs text-zinc-800 truncate">
                                {reserva?.clienteReservante?.nombreCompleto || 'Cliente con reserva'}
                            </p>
                            {reserva?.horaRecojo && (
                                <p className="text-xs text-amber-900 font-medium tabular-nums">
                                    Hora: {format(new Date(reserva.horaRecojo), 'hh:mm a')}
                                </p>
                            )}
                        </div>
                    )}

                    {room.estado === 'limpieza' && (
                        <div className="p-2.5 rounded-md bg-sky-50/70 border border-sky-200 flex items-center gap-2 text-xs text-sky-950">
                            <SparklesIcon className="size-4 text-sky-700 shrink-0" aria-hidden="true" />
                            <span>En proceso de aseo</span>
                        </div>
                    )}

                    {room.estado === 'mantenimiento' && (
                        <div className="p-2.5 rounded-md bg-orange-50/70 border border-orange-200 flex items-center gap-2 text-xs text-orange-950">
                            <WrenchScrewdriverIcon className="size-4 text-orange-700 shrink-0" aria-hidden="true" />
                            <span>En reparación técnica</span>
                        </div>
                    )}

                    {room.estado === 'libre' && !isReservadaHoy && (
                        <div className="p-2.5 rounded-md bg-zinc-50 border border-zinc-200 flex items-center justify-between text-xs text-zinc-600">
                            <span>Lista para check-in directo</span>
                            <span className="text-emerald-800 font-medium">Limpia</span>
                        </div>
                    )}
                </CardBody>

                {/* 3. Action Footer */}
                <div className="p-3 border-t border-zinc-200 bg-zinc-50/70 shrink-0">
                    <div className="flex items-center gap-2">
                        {room.estado === 'libre' && (
                            isReservadaHoy ? (
                                <Button
                                    fullWidth
                                    className="h-9 bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-xs rounded-md transition-colors flex-1"
                                    onPress={() => {
                                        if (!activeReservaId) return;
                                        router.push(`/dashboard/recepcion/reservado?roomId=${room.id}&reservaId=${activeReservaId}`);
                                    }}
                                >
                                    Tomar reserva
                                </Button>
                            ) : (
                                <Button
                                    fullWidth
                                    variant="bordered"
                                    className="h-9 border border-zinc-300 bg-white hover:bg-zinc-100 hover:border-zinc-400 text-zinc-950 font-medium text-xs rounded-md transition-colors flex-1"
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
                                    variant="bordered"
                                    className="h-9 border border-zinc-300 bg-white hover:bg-zinc-100 hover:border-zinc-400 text-zinc-950 font-medium text-xs rounded-md transition-colors flex-1"
                                    onPress={() => {
                                        router.push(`/dashboard/recepcion/ocupado/${room.id}`);
                                    }}
                                >
                                    Ver cuenta
                                </Button>
                                <Button
                                    size="sm"
                                    variant="bordered"
                                    className="h-9 border border-zinc-300 bg-white hover:bg-zinc-100 hover:border-zinc-400 text-zinc-800 font-medium text-xs rounded-md px-3"
                                    onPress={() => setIsExtraOpen(true)}
                                >
                                    <PlusIcon className="size-3.5" aria-hidden="true" />
                                    Extra
                                </Button>
                            </>
                        )}

                        {room.estado === 'limpieza' && (
                            <Button
                                fullWidth
                                variant="bordered"
                                className="h-9 border border-zinc-300 bg-white hover:bg-zinc-100 hover:border-zinc-400 text-zinc-950 font-medium text-xs rounded-md transition-colors flex-1"
                                isLoading={quickStateStatus === 'executing'}
                                onPress={() => executeQuickState({ idRoom: room.id, estado: 'libre' })}
                            >
                                Marcar disponible
                            </Button>
                        )}

                        {room.estado === 'mantenimiento' && (
                            <Button
                                fullWidth
                                variant="bordered"
                                className="h-9 border border-zinc-300 bg-white hover:bg-zinc-100 hover:border-zinc-400 text-zinc-950 font-medium text-xs rounded-md transition-colors flex-1"
                                isLoading={quickStateStatus === 'executing'}
                                onPress={() => executeQuickState({ idRoom: room.id, estado: 'libre' })}
                            >
                                Finalizar reparación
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

                {/* 4. Extra Consumption Full-Card Overlay */}
                {isExtraOpen && (
                    <div className="light-form absolute inset-0 z-30 bg-white p-3.5 flex flex-col justify-between overflow-y-auto">
                        {/* Overlay Header */}
                        <div className="flex items-center justify-between pb-2.5 border-b border-zinc-200 shrink-0">
                            <div className="flex items-center gap-2 min-w-0">
                                <ShoppingBagIcon className="size-4 text-zinc-600 shrink-0" aria-hidden="true" />
                                <span className="text-xs font-semibold text-zinc-950 truncate tabular-nums">
                                    Cargar consumo · Hab. {room.numero}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={handleCloseExtra}
                                aria-label="Cerrar formulario de consumo"
                                className="p-1 rounded-md text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors shrink-0 cursor-pointer"
                            >
                                <XMarkIcon className="size-4" aria-hidden="true" />
                            </button>
                        </div>

                        {/* Form Body */}
                        <form onSubmit={form.handleSubmit(onSubmitExtra)} className="flex-1 flex flex-col justify-between pt-3 space-y-2.5 min-h-0">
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
                                                            aria-label="Seleccionar producto o snack"
                                                            className="w-full h-9 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 rounded-md pl-3 pr-14 text-xs text-zinc-950 placeholder:text-zinc-500 focus:outline-none transition-colors"
                                                            displayValue={(item: Producto | null) => item?.nombre || ''}
                                                            onChange={(e) => setProductoQuery(e.target.value)}
                                                            placeholder="Buscar producto o snack..."
                                                        />
                                                        <div className="absolute inset-y-0 right-0 flex items-center pr-1.5 gap-0.5">
                                                            {value ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        onChange('');
                                                                        setProductoQuery('');
                                                                    }}
                                                                    className="p-1 rounded text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
                                                                    title="Quitar producto"
                                                                    aria-label="Quitar producto"
                                                                >
                                                                    <XMarkIcon className="size-3.5" aria-hidden="true" />
                                                                </button>
                                                            ) : null}
                                                            <ComboboxButton
                                                                aria-label="Desplegar productos"
                                                                className="p-1 rounded text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
                                                            >
                                                                <ChevronUpDownIcon className="size-4" aria-hidden="true" />
                                                            </ComboboxButton>
                                                        </div>
                                                    </div>

                                                    <ComboboxOptions
                                                        anchor={{ to: 'bottom start', gap: 4 }}
                                                        transition
                                                        className="z-50 w-(--input-width) min-w-[260px] max-h-52 overflow-y-auto rounded-lg bg-white border border-zinc-200 p-1 shadow-lg focus:outline-none transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0" // taste-skill-ignore
                                                    >
                                                        {filteredProductos.length === 0 ? (
                                                            <div className="px-3 py-2 text-xs text-zinc-600">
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
                                                                            'data-focus:bg-zinc-100 data-focus:text-zinc-950 text-zinc-800',
                                                                            isOutOfStock && 'opacity-50 cursor-not-allowed'
                                                                        )}
                                                                    >
                                                                        <div className="flex items-center gap-2 min-w-0 flex-1">
                                                                            <span className="font-medium truncate">{p.nombre}</span>
                                                                        </div>
                                                                        <div className="flex items-center gap-1.5 tabular-nums shrink-0 ml-2">
                                                                            <span className="text-zinc-950 font-semibold">
                                                                                S/{price.toFixed(2)}
                                                                            </span>
                                                                            <span
                                                                                className={cn(
                                                                                    'text-xs',
                                                                                    isOutOfStock
                                                                                        ? 'text-rose-700 font-medium'
                                                                                        : 'text-zinc-600'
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
                                                    <p className="text-rose-700 text-xs">
                                                        {form.formState.errors.productoId.message}
                                                    </p>
                                                )}
                                            </div>
                                        );
                                    }}
                                />

                                {/* Cantidad and Quick Presets */}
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
                                                        inputWrapper: 'bg-white border-zinc-300 hover:border-zinc-400 focus-within:!border-zinc-900 min-h-9 h-9 rounded-md shadow-none',
                                                        input: 'text-zinc-950 text-xs font-semibold tabular-nums',
                                                    }}
                                                />
                                            </div>
                                            <div className="flex items-center gap-1 shrink-0">
                                                {[1, 2, 3, 5].map((q) => (
                                                    <button
                                                        key={q}
                                                        type="button"
                                                        onClick={() => onChange(q)}
                                                        aria-label={`Cantidad ${q}`}
                                                        className={cn(
                                                            'h-9 w-8 rounded-md text-xs font-medium border tabular-nums transition-colors cursor-pointer',
                                                            value === q
                                                                ? 'bg-zinc-900 text-white border-zinc-900'
                                                                : 'bg-white text-zinc-700 border-zinc-300 hover:border-zinc-400 hover:text-zinc-950'
                                                        )}
                                                    >
                                                        {q}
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
                                                trigger: '!bg-white border-zinc-300 hover:border-zinc-400 min-h-9 h-9 rounded-md text-xs text-zinc-950 shadow-none',
                                                value: 'text-zinc-950 text-xs',
                                            }}
                                            popoverProps={{
                                                disableAnimation: true,
                                                classNames: {
                                                    content: 'bg-white border border-zinc-200 text-zinc-950 shadow-lg p-1 rounded-lg', // taste-skill-ignore
                                                },
                                            }}
                                            listboxProps={{
                                                itemClasses: {
                                                    base: 'data-[hover=true]:!bg-zinc-100 data-[selected=true]:!bg-zinc-100 bg-white text-zinc-900 rounded-md text-xs py-2',
                                                },
                                            }}
                                        >
                                            {(pago) => (
                                                <SelectItem key={pago.id} textValue={pago.nombre}>
                                                    <span className="text-xs text-zinc-900 font-medium">{pago.nombre}</span>
                                                </SelectItem>
                                            )}
                                        </Select>
                                    )}
                                />
                            </div>

                            {/* Total and Actions at bottom of overlay */}
                            <div className="pt-2.5 border-t border-zinc-200 shrink-0 space-y-2">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-zinc-600">Total a cargar</span>
                                    <span className="font-semibold text-zinc-950 tabular-nums">
                                        S/{totalAmount.toFixed(2)}
                                    </span>
                                </div>

                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="bordered"
                                        className="border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50 hover:text-zinc-950 text-xs h-9 px-3 rounded-md"
                                        onPress={handleCloseExtra}
                                    >
                                        Cancelar
                                    </Button>
                                    <Button
                                        type="submit"
                                        size="sm"
                                        isLoading={extraStatus === 'executing'}
                                        isDisabled={!selectedProducto || (selectedProducto && selectedProducto.stock < cantidad)}
                                        className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-xs h-9 rounded-md transition-colors"
                                    >
                                        Confirmar cargo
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
                    base: 'bg-white border border-zinc-200 text-zinc-950 rounded-lg shadow-xl overflow-hidden', // taste-skill-ignore
                    header: 'border-b border-zinc-200 p-5 bg-white',
                    body: 'p-5 gap-4 bg-white',
                    footer: 'border-t border-zinc-200 p-4 bg-zinc-50/70',
                    closeButton: 'hover:bg-zinc-100 text-zinc-500 hover:text-zinc-950 rounded-md p-2 text-base top-4 right-4',
                }}
            >
                <ModalContent>
                    {() => (
                        <>
                            <ModalHeader className="flex items-center justify-between">
                                <div>
                                    <div className="flex items-center gap-2.5">
                                        <h2 className="text-lg font-semibold text-zinc-950 tabular-nums">
                                            Habitación {room.numero}
                                        </h2>
                                        {getStatusPill()}
                                    </div>
                                    <p className="text-xs text-zinc-600 mt-0.5">
                                        {room.tipoHabitacion?.nombre || 'Categoría estándar'} · Nivel {room.nivel || 1}
                                    </p>
                                </div>
                            </ModalHeader>

                            <ModalBody>
                                {/* Clean Visual Preview */}
                                <div className="relative h-44 w-full shrink-0 rounded-md overflow-hidden border border-zinc-200 bg-zinc-100">
                                    <Image
                                        src={room.tipoHabitacion?.imagen || '/img/room-nobg.png'}
                                        alt={room.tipoHabitacion?.nombre || 'Habitación'}
                                        fill
                                        className="object-cover"
                                    />
                                </div>

                                {/* Divided Spec Summary Strip */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 shrink-0 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 border border-zinc-200 rounded-md bg-zinc-50 text-xs">
                                    <div className="p-3 min-w-0">
                                        <span className="text-zinc-600 block mb-0.5">Tarifa base</span>
                                        <span className="font-semibold text-zinc-950 tabular-nums block">
                                            S/{room.precio.toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="p-3 min-w-0">
                                        <span className="text-zinc-600 block mb-0.5">Capacidad</span>
                                        <span className="font-semibold text-zinc-950 tabular-nums block">
                                            {room.capacidad} {room.capacidad === 1 ? 'persona' : 'personas'}
                                        </span>
                                    </div>
                                    <div className="p-3 min-w-0">
                                        <span className="text-zinc-600 block mb-0.5">Categoría</span>
                                        <span className="font-semibold text-zinc-950 block wrap-break-word">
                                            {room.tipoHabitacion?.nombre || 'Estándar'}
                                        </span>
                                    </div>
                                </div>

                                {/* Active Stay Information if Occupied */}
                                {room.estado === 'ocupado' && activeEstadia && (
                                    <div className="shrink-0 p-3.5 rounded-md bg-zinc-50 border border-zinc-200 space-y-2.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <UserCircleIcon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
                                                <span className="text-sm font-semibold text-zinc-950 truncate">{guestName}</span>
                                            </div>
                                            <span className="text-xs text-zinc-600 shrink-0">
                                                Estadía activa
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-zinc-200 text-xs tabular-nums">
                                            <div>
                                                <span className="text-zinc-600 block">Fecha de entrada</span>
                                                <span className="text-zinc-950 font-medium">
                                                    {format(new Date(activeEstadia.fechaEntrada), "dd 'de' MMMM · hh:mm a", { locale: es })}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-zinc-600 block">Fecha de salida</span>
                                                <span className="text-zinc-950 font-medium">
                                                    {format(new Date(activeEstadia.fechaSalida), "dd 'de' MMMM · hh:mm a", { locale: es })}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Room Description */}
                                {room.descripcion && (
                                    <div className="space-y-1">
                                        <span className="text-xs font-semibold text-zinc-900">Descripción</span>
                                        <p className="text-sm text-zinc-600 leading-relaxed">{room.descripcion}</p>
                                    </div>
                                )}

                                {/* Amenities List */}
                                <div className="space-y-2">
                                    <span className="text-xs font-semibold text-zinc-900">Servicios y amenidades</span>
                                    {room.amenitiesHabitacion && room.amenitiesHabitacion.length > 0 ? (
                                        <div className="flex gap-1.5 flex-wrap">
                                            {room.amenitiesHabitacion.map((amenity) => (
                                                <span
                                                    key={amenity.id}
                                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs bg-zinc-50 border border-zinc-200 text-zinc-800"
                                                >
                                                    <CheckCircleIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                                    {amenity.amenities?.nombre || ''}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-zinc-600">No hay amenidades especificadas.</p>
                                    )}
                                </div>
                            </ModalBody>

                            <ModalFooter>
                                <Button
                                    size="sm"
                                    variant="bordered"
                                    className="border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50 hover:text-zinc-950 text-xs font-medium h-9 px-4 rounded-md"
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
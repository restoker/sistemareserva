'use client';

import { Habitacion, Producto, Reserva, TipoPago } from '@/interfaces';
import { crearExtraAction } from '@/server/actions/hospedaje/crear-extra-action';
import { crearExtraSchema } from '@/types/crear-extra-schema';
import { addToast, Autocomplete, AutocompleteItem, Button, Card, CardBody, CardFooter, Chip, cn, Divider, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, NumberInput, Select, SelectItem, useDisclosure } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Icon } from '@iconify/react';
import { useAction } from 'next-safe-action/hooks';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import MaintainButton from '../MaintainButton';
import { InformationCircleIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { format, formatDistance, subDays } from 'date-fns'
import { es } from "date-fns/locale";
import { TruckIcon } from './IconRecojo';

interface IProps {
    room: Habitacion & { estadias?: { huesped?: { nombreCompleto?: string } }[] };
    productos: Producto[];
    reserva: Reserva,
    tiposDePago: TipoPago[]
    reservadasHoy?: number[];
    reservasIdWithRoom?: { room: number, id: string }[];
}

const RoomDown = ({ room, productos, reserva, tiposDePago, reservadasHoy, reservasIdWithRoom }: IProps) => {
    // console.log(reserva);
    // const isReservadaHoy = reservadasHoy?.includes(room.numero) && room.estado !== 'ocupado';
    const [isOpen, setIsOpen] = React.useState<boolean>(false);
    const [isReservadaHoy, setisReservadaHoy] = React.useState(false);
    const { isOpen: isDetailOpen, onOpen: onOpenDetail, onClose: onCloseDetail } = useDisclosure();
    const router = useRouter();

    const { execute, status } = useAction(crearExtraAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Se creo un nuevo extra',
                        description: data.msg,
                        color: 'success',
                    });
                    form.reset();
                    setIsOpen(false);
                }

                if (!data.ok) {
                    addToast({
                        title: 'Action error',
                        description: data.msg,
                        color: 'danger',
                    })
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error',
                description: 'Error al crear el extra',
                color: 'danger',
            })
        }
    })

    const form = useForm<z.infer<typeof crearExtraSchema>>({
        resolver: zodResolver(crearExtraSchema),
        defaultValues: {
            habitacionId: room.id,
            cantidad: 1,
            tipoPagoId: '',
            tipoComprobanteId: 0,
            productoId: '',
        }
    })

    const selectedProductoId = form.watch('productoId');
    const cantidad = form.watch('cantidad') || 0;

    const selectedProducto = React.useMemo(() => {
        return productos.find((p) => p.id === selectedProductoId);
    }, [productos, selectedProductoId]);

    const priceUnit = selectedProducto ? (selectedProducto.precioTurista ?? selectedProducto.precioVenta ?? 0) : 0;
    const totalAmount = selectedProducto && cantidad > 0 ? priceUnit * cantidad : 0;

    const onSubmit = (data: z.infer<typeof crearExtraSchema>) => {
        execute(data);
    };

    const getCardStyleByStatus = (estado?: string | null, isReservadaHoy?: boolean) => {
        if (isReservadaHoy) {
            return "bg-pink-400 border-pink-500 shadow-lg shadow-pink-500/20";
        }

        switch (estado) {
            case "libre":
                return "bg-lime-400 border-lime-500 shadow-lg shadow-lime-500/20";
            case "ocupado":
                return "bg-red-500 border-red-600 shadow-lg shadow-red-500/20";
            case "mantenimiento":
                return "bg-amber-400 border-amber-500 shadow-lg shadow-amber-500/20";
            case "limpieza":
                return "bg-cyan-400 border-cyan-500 shadow-lg shadow-cyan-500/20";
            default:
                return "border-zinc-700";
        }
    };

    const renderButton = (typo: string, isReservadaHoy?: boolean) => {
        switch (typo) {
            case 'libre':

                return (
                    isReservadaHoy
                        ?
                        <Button
                            fullWidth
                            className='bg-pink-400 text-zinc-950 font-bold'
                            onPress={() => {
                                if (!reserva.id) return;
                                router.push(`/dashboard/recepcion/reservado?roomId=${room.id}&reservaId=${reserva.id}`)
                            }}
                        >
                            Tomar reserva
                        </Button>
                        :
                        (
                            <Button
                                fullWidth
                                className='bg-lime-400 text-zinc-950 font-bold'
                                onPress={() => {
                                    router.push(`/dashboard/recepcion/new?roomId=${room.id}`)
                                }}
                            >
                                Hospedar
                            </Button>
                        )
                )

            case "ocupado":

                return (
                    <Button
                        className='font-bold w-full bg-red-500'
                        onPress={() => {
                            router.push(`/dashboard/recepcion/ocupado/${room.id}`)
                        }}
                    >
                        Acciones
                    </Button>
                );

            case "mantenimiento":

                return (
                    <Button color="warning" className='font-bold w-full' onPress={() => { }}>
                        Mantenimiento
                    </Button>
                )

            case "reservado":

                return (
                    <Button color="primary" className='font-bold w-full' onPress={() => { }}>
                        Reservado
                    </Button>
                );

            case "limpieza":

                return (
                    <Button color="secondary" className='w-full font-bold bg-cyan-400' onPress={() => { }}>
                        Limpieza
                    </Button>
                );

            default:
                return null;
        }
    }

    const content = isOpen
        ?
        (
            <div className="h-full w-full flex flex-col bg-zinc-950/98 text-white p-4 rounded-2xl overflow-y-auto">
                {/* Header Section */}
                <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3 mb-2 shrink-0">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-linear-to-tr from-lime-500/20 to-teal-500/20 border border-lime-500/30 text-lime-400 shadow-inner">
                            <Icon icon="solar:cart-large-minimalistic-bold" className="size-5" />
                        </div>
                        <div>
                            <h2 className="text-sm font-bold text-white tracking-tight leading-none">Cargar Extra</h2>
                            <p className="text-[11px] text-zinc-400 mt-0.5">Habitación N° {room.numero}</p>
                        </div>
                    </div>
                    <Button
                        isIconOnly
                        size="sm"
                        radius="full"
                        variant="flat"
                        className="bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-800"
                        onPress={() => setIsOpen(false)}
                    >
                        <Icon icon="solar:close-circle-bold" className="size-5" />
                    </Button>
                </div>

                {/* Form Body */}
                <form className="flex-1 flex flex-col justify-between gap-3" onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="space-y-3">
                        {/* Producto Selection */}
                        <Controller
                            control={form.control}
                            name="productoId"
                            render={({ field: { value, onChange } }) => (
                                <div className="flex flex-col gap-1">
                                    <Autocomplete
                                        aria-label="Seleccionar producto"
                                        className="w-full"
                                        defaultItems={productos}
                                        label="Producto / Consumo"
                                        labelPlacement="outside"
                                        placeholder="Buscar producto..."
                                        variant="bordered"
                                        selectedKey={value ? String(value) : null}
                                        onSelectionChange={(key) => onChange(key ? String(key) : '')}
                                        popoverProps={{
                                            classNames: {
                                                content: "bg-zinc-950 border border-zinc-800 text-zinc-100 shadow-2xl p-1",
                                            }
                                        }}
                                        listboxProps={{
                                            itemClasses: {
                                                base: "data-[hover=true]:bg-zinc-800 data-[selected=true]:bg-zinc-800 text-zinc-200 rounded-lg text-xs py-2",
                                            }
                                        }}
                                        inputProps={{
                                            classNames: {
                                                inputWrapper: "bg-zinc-900 border-zinc-800 group-data-[focus=true]:border-lime-500 hover:border-zinc-700 text-zinc-100 min-h-10 h-10",
                                                input: "text-zinc-100 placeholder:text-zinc-500 text-xs font-normal",
                                            }
                                        }}
                                        startContent={<Icon icon="solar:box-minimalistic-bold-duotone" className="text-zinc-400 size-4 shrink-0" />}
                                    >
                                        {(producto) => (
                                            <AutocompleteItem
                                                key={producto.id}
                                                textValue={producto.nombre}
                                            >
                                                <div className="flex gap-2.5 items-center justify-between w-full">
                                                    <div className="flex gap-2 items-center min-w-0">
                                                        {producto.imagen ? (
                                                            <Image
                                                                alt={producto.nombre}
                                                                className="shrink-0 size-7 object-contain rounded bg-zinc-800"
                                                                width={28}
                                                                height={28}
                                                                src={producto.imagen}
                                                            />
                                                        ) : (
                                                            <div className="shrink-0 size-7 rounded bg-zinc-800 flex items-center justify-center text-zinc-400">
                                                                <Icon icon="solar:box-bold" className="size-4" />
                                                            </div>
                                                        )}
                                                        <span className="text-xs font-semibold text-zinc-100 truncate">{producto.nombre}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                        <span className="text-[11px] font-bold text-lime-400">
                                                            S/ {(producto.precioTurista ?? producto.precioVenta ?? 0).toFixed(2)}
                                                        </span>
                                                        <span className={cn(
                                                            "text-[10px] px-1.5 py-0.5 rounded font-bold",
                                                            producto.stock > 5 ? "bg-lime-950 text-lime-400 border border-lime-800/50" :
                                                                producto.stock > 0 ? "bg-amber-950 text-amber-400 border border-amber-800/50" :
                                                                    "bg-red-950 text-red-400 border border-red-800/50"
                                                        )}>
                                                            {producto.stock > 0 ? `${producto.stock} ud` : 'Sin stock'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </AutocompleteItem>
                                        )}
                                    </Autocomplete>
                                    {form.formState.errors.productoId && (
                                        <p className="text-red-400 text-[11px] font-medium flex items-center gap-1 mt-0.5">
                                            <Icon icon="solar:danger-circle-bold" className="size-3.5" />
                                            {form.formState.errors.productoId.message}
                                        </p>
                                    )}
                                </div>
                            )}
                        />

                        {/* Selected Product Details Mini Preview */}
                        {selectedProducto && (
                            <div className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-900/90 border border-zinc-800/80 shadow-sm">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    {selectedProducto.imagen ? (
                                        <Image
                                            src={selectedProducto.imagen}
                                            alt={selectedProducto.nombre}
                                            width={32}
                                            height={32}
                                            className="rounded-lg object-contain bg-zinc-800 shrink-0 border border-zinc-700/50"
                                        />
                                    ) : (
                                        <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400 shrink-0">
                                            <Icon icon="solar:box-minimalistic-bold-duotone" className="size-4" />
                                        </div>
                                    )}
                                    <div className="truncate">
                                        <p className="text-xs font-semibold text-zinc-200 truncate">{selectedProducto.nombre}</p>
                                        <p className="text-[11px] text-lime-400 font-medium">
                                            Precio: <span className="font-bold">S/ {priceUnit.toFixed(2)}</span>
                                        </p>
                                    </div>
                                </div>
                                <Chip
                                    size="sm"
                                    variant="flat"
                                    color={selectedProducto.stock > 5 ? "success" : selectedProducto.stock > 0 ? "warning" : "danger"}
                                    className="text-[10px] font-bold shrink-0"
                                >
                                    Stock: {selectedProducto.stock}
                                </Chip>
                            </div>
                        )}

                        {/* Cantidad Input */}
                        <Controller
                            control={form.control}
                            name="cantidad"
                            render={({ field: { value, onChange } }) => (
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex items-center justify-between">
                                        <label className="text-zinc-300 text-xs font-medium flex items-center gap-1.5">
                                            <Icon icon="solar:hashtag-square-bold-duotone" className="text-zinc-400 size-4" />
                                            Cantidad
                                        </label>
                                        {selectedProducto && (
                                            <span className="text-[11px] text-zinc-400">
                                                Disp: <span className="font-semibold text-zinc-200">{selectedProducto.stock}</span>
                                            </span>
                                        )}
                                    </div>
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
                                                    inputWrapper: "bg-zinc-900/90 border-zinc-800 group-data-[focus=true]:border-lime-500 hover:border-zinc-700 text-zinc-100 min-h-10 h-10",
                                                    input: "text-zinc-100 text-xs font-semibold",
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
                                                        "px-2 py-2 rounded-lg text-xs font-semibold transition-all border",
                                                        value === q
                                                            ? "bg-lime-500/20 text-lime-400 border-lime-500/40 shadow-sm shadow-lime-500/10"
                                                            : "bg-zinc-900/80 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200"
                                                    )}
                                                >
                                                    +{q}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    {form.formState.errors.cantidad && (
                                        <p className="text-red-400 text-[11px] font-medium flex items-center gap-1 mt-0.5">
                                            <Icon icon="solar:danger-circle-bold" className="size-3.5" />
                                            {form.formState.errors.cantidad.message}
                                        </p>
                                    )}
                                    {selectedProducto && selectedProducto.stock < value && (
                                        <div className="p-2 rounded-lg bg-red-950/60 border border-red-800/60 text-red-300 text-[11px] flex items-center gap-1.5 mt-1">
                                            <Icon icon="solar:danger-triangle-bold" className="size-4 text-red-400 shrink-0" />
                                            <span>Excede stock ({selectedProducto.stock} disponibles)</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        />

                        {/* Tipo de Pago */}
                        <Controller
                            control={form.control}
                            name="tipoPagoId"
                            render={({ field: { value, onChange } }) => (
                                <div className="flex flex-col gap-1">
                                    <Select
                                        aria-label="Tipo de pago"
                                        className="w-full"
                                        items={tiposDePago}
                                        label="Método de pago"
                                        labelPlacement="outside"
                                        placeholder="Seleccione método de pago"
                                        variant="bordered"
                                        selectedKeys={value ? [String(value)] : []}
                                        onSelectionChange={(keys) => {
                                            const selected = Array.from(keys)[0];
                                            onChange(selected ? String(selected) : '');
                                        }}
                                        classNames={{
                                            trigger: "!bg-zinc-900 border-zinc-800 group-data-[focus=true]:border-lime-500 hover:bg-zinc-800/80 hover:border-zinc-700 text-zinc-100 min-h-10 h-10",
                                            label: "text-zinc-300 text-xs font-medium mb-1",
                                            value: "text-zinc-100 text-xs font-medium group-data-[has-value=true]:text-zinc-100",
                                            innerWrapper: "text-zinc-100",
                                        }}
                                        popoverProps={{
                                            classNames: {
                                                content: "bg-zinc-950 border border-zinc-800 text-zinc-100 shadow-2xl p-1",
                                            }
                                        }}
                                        listboxProps={{
                                            itemClasses: {
                                                base: "data-[hover=true]:!bg-zinc-800 data-[selected=true]:!bg-zinc-800 bg-zinc-900 text-zinc-200 rounded-lg text-xs py-2",
                                            }
                                        }}
                                        startContent={<Icon icon="solar:card-bold-duotone" className="text-zinc-400 size-4 shrink-0" />}
                                    >
                                        {(pago) => {
                                            const nombreLower = pago.nombre.toLowerCase();
                                            let iconName = "solar:card-transfer-bold-duotone";
                                            if (nombreLower.includes("efectivo")) iconName = "solar:wallet-money-bold-duotone";
                                            else if (nombreLower.includes("tarjeta") || nombreLower.includes("pos") || nombreLower.includes("visa")) iconName = "solar:card-bold-duotone";
                                            else if (nombreLower.includes("yape") || nombreLower.includes("plin") || nombreLower.includes("transferencia")) iconName = "solar:qr-code-bold-duotone";
                                            else if (nombreLower.includes("falta") || nombreLower.includes("deuda") || nombreLower.includes("cuenta")) iconName = "solar:clock-circle-bold-duotone";

                                            return (
                                                <SelectItem key={pago.id} textValue={pago.nombre}>
                                                    <div className="flex items-center gap-2 text-xs">
                                                        <Icon icon={iconName} className="size-4 text-lime-400 shrink-0" />
                                                        <span className="font-medium text-zinc-200">{pago.nombre}</span>
                                                    </div>
                                                </SelectItem>
                                            );
                                        }}
                                    </Select>
                                    {form.formState.errors.tipoPagoId && (
                                        <p className="text-red-400 text-[11px] font-medium flex items-center gap-1 mt-0.5">
                                            <Icon icon="solar:danger-circle-bold" className="size-3.5" />
                                            {form.formState.errors.tipoPagoId.message}
                                        </p>
                                    )}
                                </div>
                            )}
                        />
                    </div>

                    {/* Bottom Actions & Price Summary */}
                    <div className="space-y-2.5 pt-2 shrink-0 border-t border-zinc-800/80 mt-auto">
                        {/* Total Calculated Banner */}
                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-linear-to-r from-lime-950/50 via-teal-950/40 to-zinc-900 border border-lime-500/30">
                            <div className="flex flex-col">
                                <span className="text-[10px] uppercase font-bold tracking-wider text-lime-400/90">Total Consumo</span>
                                <span className="text-[11px] text-zinc-400 truncate max-w-[140px]">
                                    {selectedProducto && cantidad > 0
                                        ? `${cantidad}x ${selectedProducto.nombre}`
                                        : 'Seleccione producto'}
                                </span>
                            </div>
                            <div className="text-right">
                                <span className="text-base font-black text-lime-400">
                                    S/ {totalAmount.toFixed(2)}
                                </span>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="flat"
                                size="sm"
                                className="bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-800 font-medium text-xs px-3"
                                onPress={() => setIsOpen(false)}
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                size="sm"
                                isLoading={status === 'executing'}
                                isDisabled={!selectedProducto || (selectedProducto && selectedProducto.stock < cantidad) || status === 'executing'}
                                className="flex-1 bg-linear-to-r from-lime-500 to-lime-500 hover:from-lime-400 hover:to-teal-400 text-zinc-950 font-extrabold text-xs shadow-lg shadow-lime-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
                            // startContent={status !== 'executing' ? <Icon icon="solar:cart-large-minimalistic-bold" className="size-4 shrink-0" /> : null}
                            >
                                {status === 'executing' ? 'Cargando...' : `Cargar Extra ${totalAmount > 0 ? `(S/ ${totalAmount.toFixed(2)})` : ''}`}
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        )
        :
        (
            renderButton(room.estado!, isReservadaHoy)
        );

    useEffect(() => {
        if (Object.keys(reserva).length === 0) return;
        if (Object.keys(reserva).length !== 0) {
            setisReservadaHoy(true);
        }
    }, [reserva])

    return (
        <div>
            {/* make a loading */}
            {status === 'executing' ? (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/50 backdrop-blur-xs">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-500"></div>
                </div>
            ) : null}

            {/* Room Card */}
            <Card
                key={room.id}
                className={cn(
                    "relative w-full max-w-[400px] pb-[120px] rounded-2xl cursor-pointer hover:scale-101 hover:transition-transform hover:duration-300 border-2 transition-all",
                    getCardStyleByStatus(room.estado, isReservadaHoy)
                )}
            >
                {/* Details Button */}
                <Button
                    isIconOnly
                    size="sm"
                    radius="full"
                    aria-label="Ver detalles de habitación"
                    className="absolute top-1 left-1/2 -translate-x-1/2 z-20 bg-zinc-950/50 hover:bg-zinc-600 text-white backdrop-blur-md border border-white/80 shadow-md transition-all hover:scale-105"
                    onPress={onOpenDetail}
                >
                    <InformationCircleIcon className="size-7 text-lime-400" />
                </Button>

                {
                    room.estado === "libre" || room.estado === "limpieza" || room.estado === "mantenimiento"
                        ?
                        null
                        :
                        <Button
                            className={cn(
                                "absolute right-4 top-8 z-20 font-bold text-xs shadow-lg transition-all duration-300",
                                isOpen
                                    ? "bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700"
                                    : "bg-linear-to-r from-lime-600 to-teal-600 hover:from-lime-500 hover:to-teal-500 text-white shadow-lime-950/50"
                            )}
                            isIconOnly={isOpen}
                            radius="full"
                            size="sm"
                            startContent={!isOpen ? <Icon icon="solar:cart-plus-bold" className="size-4" /> : null}
                            onPress={() => setIsOpen((prev) => !prev)}
                        >
                            {isOpen ? <Icon icon="solar:close-circle-bold" className="size-5" /> : "Extra"}
                        </Button>
                }
                <CardBody className="relative min-h-[300px] bg-linear-gradient-to-br from-content1 to-default-100/50 p-8 before:inset-0 before:h-full before:w-full before:content-['']">
                    <h1 className="text-black absolute top-8 left-8 z-10 font-extrabold bg-white px-2 rounded-2xl">N° {room.numero}</h1>
                    <div className='rounded-2xl overflow-hidden'>
                        <Image loading='eager' width={0} height={0} sizes='100vw' src={room.tipoHabitacion?.imagen || "/img/room-nobg.png"} alt="habitacion" className='size-full rounded-t-2xl absolute top-0 left-0 z-0' />
                        {room.estado === 'ocupado'
                            ?
                            <div className="absolute text-black text-xs top-30 left-0 z-0 bg-white px-2 w-full overflow-y-hidden rounded-md py-3">
                                <div className='flex flex-col items-center justify-center h-full'>
                                    <div className='flex items-center gap-2 font-bold'><UserCircleIcon className='size-6' /> {room.estadias![0].huesped?.nombreCompleto}</div>
                                    {/* <span> {formatDuration({ months: room.estadias[0].fechaSalida.getMonth() - room.estadias[0].fechaEntrada.getMonth(), days: room.estadias[0].fechaSalida.getDate() - room.estadias[0].fechaEntrada.getDate() })}</span> */}
                                    <div className='font-bold flex justify-center items-center'>Restante:<span className='font-semibold'>{formatDistance(subDays(room.estadias![0].fechaSalida, 0), new Date(), { addSuffix: true, locale: es })}</span></div>
                                    <div className='flex-col gap-2'>
                                        <p className='font-bold'>Check-In:
                                            <span className='font-semibold'>{' '}{room.estadias![0].fechaEntrada.toLocaleDateString()}</span>{' '}-{' '}
                                            <span className='font-semibold'>{' '}{room.estadias![0].fechaEntrada.toLocaleTimeString('pe', { hour: '2-digit', minute: '2-digit', hour12: true })}</span>
                                        </p>
                                        <p className='font-bold'>Check-Out:
                                            <span className='font-semibold'>{' '}{room.estadias![0].fechaSalida.toLocaleDateString()}</span>{' '}-{' '}
                                            <span className='font-semibold'>{' '}{room.estadias![0].fechaSalida.toLocaleTimeString('pe', { hour: '2-digit', minute: '2-digit', hour12: true })}</span>
                                        </p>
                                    </div>
                                    <div></div>
                                </div>
                            </div>
                            :
                            null
                        }
                        {
                            isReservadaHoy
                                ?
                                <Image
                                    className='size-16 absolute bottom-2 right-5'
                                    src={'/img/reservado.png'}
                                    height={0}
                                    width={0}
                                    sizes='100vw'
                                    alt='reservado'
                                />
                                :
                                null
                        }
                        {isReservadaHoy
                            ?
                            <div className='absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2 text-zinc-950 flex gap-2 items-center bg-zinc-50 px-2 py-1 rounded-2xl justify-start w-2/3'>
                                {/* <Icon icon="svg-spinners:clock" width={28} height={28} className='' /> */}
                                <div className='flex flex-col items-center w-full'>
                                    <p className='text-center text-medium font-bold'>Habitacion Reservada</p>
                                    {/* <p className='font-semibold'>Recojo</p> */}
                                    <div className='text-sm font-bold'>Hora recojo: <span className='font-semibold'>{reserva.horaRecojo ? format(reserva.horaRecojo, 'hh:mm a') : 'N/A'}</span></div>
                                    {reserva.horaRecojo ? <p className="animate-bounce p-0 m-0 text-xl">...</p> : null}
                                    {reserva.precioRecojo && reserva.precioRecojo > 0 ? <TruckIcon className='text-black' /> : null}
                                </div>
                            </div>
                            :
                            null
                        }
                    </div>
                    {isReservadaHoy || room.estado === 'ocupado' ? null : <div className='absolute bottom-1 right-1 z-0 text-cyan-600 flex items-center bg-zinc-50/5 backdrop-blur-md rounded-2xl'>
                        <MaintainButton estado={room.estado as 'libre' | 'limpieza' | 'mantenimiento'} idRoom={room.id} />
                    </div>}
                    {room.estado === 'limpieza' ? <div className='absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2 text-cyan-600 flex gap-2 items-center bg-zinc-50/5 backdrop-blur-md px-2 py-1 rounded-2xl justify-start'>
                        <Icon icon="svg-spinners:clock" width={28} height={28} className='' />
                        limpiando<p className="animate-bounce p-0 m-0 text-xl">...</p>
                    </div> : null}
                </CardBody>
                <CardFooter
                    className={cn(
                        "absolute bottom-0 h-[120px] overflow-visible duration-300 ease-in-out transition-all bg-zinc-950 flex gap-2 z-30",
                        {
                            "h-full rounded-2xl p-0": isOpen,
                            "px-6 border-t-1 border-default-100": !isOpen,
                        },
                    )}
                >
                    {content}
                </CardFooter>
            </Card>

            {/* Room Details Modal */}
            <Modal
                isOpen={isDetailOpen}
                onClose={onCloseDetail}
                size="lg"
                scrollBehavior="inside"
                backdrop="blur"
                classNames={{
                    base: "bg-zinc-950 border border-zinc-800/80 text-zinc-100 rounded-3xl shadow-2xl overflow-hidden",
                    header: "border-b border-zinc-800/80 p-5 bg-zinc-950/90",
                    body: "p-6 space-y-5 bg-zinc-950",
                    footer: "border-t border-zinc-800/80 p-4 bg-zinc-950/90",
                    closeButton: "hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-full p-2 text-lg top-4 right-4",
                }}
            >
                <ModalContent>
                    {() => (
                        <>
                            <ModalHeader className="flex items-center gap-3">
                                <div className="p-2.5 rounded-2xl bg-linear-to-br from-lime-500/20 to-teal-500/20 border border-lime-500/30 text-lime-400">
                                    <Icon icon="solar:info-square-bold-duotone" className="size-6" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-lg font-black text-white tracking-tight">Habitación N° {room.numero}</h2>
                                        <Chip size="sm" variant="flat" className="bg-lime-500/10 text-lime-400 border border-lime-500/30 font-bold text-xs">
                                            {room.tipoHabitacion.nombre}
                                        </Chip>
                                    </div>
                                    <p className="text-xs text-zinc-400 font-normal">Detalles completos y servicios disponibles</p>
                                </div>
                            </ModalHeader>

                            <ModalBody className="space-y-4">
                                {/* Visual Banner */}
                                <div className="relative h-44 w-full rounded-2xl overflow-hidden border border-zinc-800/80 group">
                                    <Image
                                        src={room.tipoHabitacion?.imagen || "/img/room-nobg.png"}
                                        alt={room.tipoHabitacion?.nombre || "Habitación"}
                                        fill
                                        className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                    />
                                    <div className="absolute inset-0 bg-linear-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
                                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                                        <span className="text-xs font-semibold text-zinc-300 backdrop-blur-md bg-black/40 px-3 py-1 rounded-full border border-white/10">
                                            Estado: <span className="capitalize font-bold text-white">{room.estado}</span>
                                        </span>
                                        <span className="text-lg font-black text-lime-400 backdrop-blur-md bg-black/60 px-3 py-1 rounded-full border border-lime-500/30 shadow-lg">
                                            S/ {room.precio}
                                        </span>
                                    </div>
                                </div>

                                {/* Bento Grid Specs */}
                                <div className="grid grid-cols-3 gap-3">
                                    <div className="flex flex-col p-3 rounded-2xl bg-zinc-900/90 border border-zinc-800/80">
                                        <div className="flex items-center gap-1.5 text-zinc-400 mb-1">
                                            <Icon icon="solar:tag-price-bold-duotone" className="size-4 text-lime-400" />
                                            <span className="text-[11px] font-medium">Precio</span>
                                        </div>
                                        <span className="text-sm font-extrabold text-white">S/ {room.precio}</span>
                                    </div>

                                    <div className="flex flex-col p-3 rounded-2xl bg-zinc-900/90 border border-zinc-800/80">
                                        <div className="flex items-center gap-1.5 text-zinc-400 mb-1">
                                            <Icon icon="solar:bed-bold-duotone" className="size-4 text-teal-400" />
                                            <span className="text-[11px] font-medium">Tipo</span>
                                        </div>
                                        <span className="text-sm font-extrabold text-white truncate">{room.tipoHabitacion.nombre}</span>
                                    </div>

                                    <div className="flex flex-col p-3 rounded-2xl bg-zinc-900/90 border border-zinc-800/80">
                                        <div className="flex items-center gap-1.5 text-zinc-400 mb-1">
                                            <Icon icon="solar:users-group-two-rounded-bold-duotone" className="size-4 text-cyan-400" />
                                            <span className="text-[11px] font-medium">Capacidad</span>
                                        </div>
                                        <span className="text-sm font-extrabold text-white">{room.capacidad} persona(s)</span>
                                    </div>
                                </div>

                                {/* Descripción */}
                                {room.descripcion && (
                                    <div className="p-3.5 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 space-y-1">
                                        <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
                                            <Icon icon="solar:notes-bold-duotone" className="size-4 text-zinc-400" />
                                            <span>Descripción</span>
                                        </div>
                                        <p className="text-xs text-zinc-400 leading-relaxed font-normal">{room.descripcion}</p>
                                    </div>
                                )}

                                {/* Estancia if ocupado */}
                                {room.estado === 'ocupado' && room.estadias?.[0] && (
                                    <div className="p-3.5 rounded-2xl bg-linear-to-r from-red-950/40 via-zinc-900 to-zinc-900 border border-red-900/40 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Icon icon="solar:user-circle-bold-duotone" className="size-5 text-red-400" />
                                                <span className="text-xs font-bold text-zinc-100">{room.estadias[0].huesped?.nombreCompleto || 'Huésped activo'}</span>
                                            </div>
                                            <Chip size="sm" variant="flat" color="danger" className="text-[10px] font-bold">
                                                Ocupado
                                            </Chip>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-zinc-800/60 text-[11px]">
                                            <div>
                                                <span className="text-zinc-500 font-medium block">Check-In</span>
                                                <span className="text-zinc-200 font-semibold">
                                                    {room.estadias[0].fechaEntrada.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-zinc-500 font-medium block">Check-Out</span>
                                                <span className="text-zinc-200 font-semibold">
                                                    {room.estadias[0].fechaSalida.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Servicios / Amenities */}
                                <div className="space-y-2">
                                    <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
                                        <Icon icon="solar:stars-minimalistic-bold-duotone" className="size-4 text-lime-400" />
                                        <span>Servicios y Amenidades</span>
                                    </div>
                                    {room.amenitiesHabitacion && room.amenitiesHabitacion.length > 0 ? (
                                        <div className="flex gap-1.5 flex-wrap">
                                            {room.amenitiesHabitacion.map((amenity) => (
                                                <Chip
                                                    key={amenity.id}
                                                    size="sm"
                                                    variant="flat"
                                                    className="bg-lime-500/10 text-lime-400 border border-lime-500/20 font-semibold text-xs py-1"
                                                    startContent={<Icon icon="solar:check-circle-bold" className="size-3.5 text-lime-400 ml-1" />}
                                                >
                                                    {amenity.amenities?.nombre || ''}
                                                </Chip>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-zinc-500 italic">No hay servicios especificados</p>
                                    )}
                                </div>
                            </ModalBody>

                            <ModalFooter>
                                <Button
                                    size="sm"
                                    variant="flat"
                                    className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 font-semibold text-xs px-5"
                                    onPress={onCloseDetail}
                                >
                                    Cerrar
                                </Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </div>
    )
}

export default RoomDown
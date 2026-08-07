'use client';

import { Habitacion, Producto, Reserva, TipoPago } from '@/interfaces';
import { crearExtraAction } from '@/server/actions/hospedaje/crear-extra-action';
import { crearExtraSchema } from '@/types/crear-extra-schema';
import { addToast, Autocomplete, AutocompleteItem, Button, Card, CardBody, CardFooter, Chip, cn, Divider, NumberInput, Select, SelectItem, Tooltip } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Icon } from '@iconify/react';
import { useAction } from 'next-safe-action/hooks';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import MaintainButton from '../MaintainButton';
import { UserCircleIcon } from '@heroicons/react/24/outline';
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
            // tipoCliente: 'local',
            cantidad: 0,
            tipoPagoId: '',
            tipoComprobanteId: 0,
            productoId: '',
        }
    })
    // console.log(reserva.horaRecojo?.toLocaleString());
    const onSubmit = (data: z.infer<typeof crearExtraSchema>) => {
        // console.log(data);
        execute(data);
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
            <div className="h-full w-full items-start justify-center overflow-auto px-4 pb-24 pt-20 ">
                <div className="flex flex-col gap-2">
                    {/* <h1 className="text-medium font-semibold text-white">N° {room.numero}</h1> */}
                    {/* <Divider className="mb-1 mt-1" /> */}
                    {/* <Form
                        {...form}
                        className="w-full"
                        validationBehavior="native"
                    > */}
                    <form className='space-y-5' onSubmit={form.handleSubmit(onSubmit)}>
                        {/* <Input
                            autoFocus
                            fullWidth
                            isRequired
                            aria-label="nombre del producto"
                            classNames={{
                                inputWrapper: "group-data-[focus-visible=true]:outline-foreground",
                                label: "dark:text-default-800",
                                input: "dark:text-default-800",
                            }}
                            label="Nombre del producto"
                            labelPlacement="outside"
                            placeholder="P.e. Coca-Cola"
                        /> */}
                        <Controller
                            control={form.control}
                            name='productoId'
                            render={({ field: { value, onChange } }) => {
                                return (
                                    <Autocomplete
                                        className="max-w-xs"
                                        defaultItems={productos}
                                        label="Seleccione un producto"
                                        labelPlacement="inside"
                                        placeholder="Seleccione un producto"
                                        variant="flat"
                                        value={value}
                                        // onChange={onChange}
                                        onSelectionChange={(value) => onChange(value)}
                                    >
                                        {(producto) => (
                                            <AutocompleteItem
                                                key={producto.id}
                                                textValue={producto.nombre}
                                            >
                                                <div className="flex gap-2 items-center">
                                                    <Image
                                                        alt={producto.nombre}
                                                        className="shrink-0 size-8 object-contain"
                                                        width={0}
                                                        height={0}
                                                        sizes='100vw'
                                                        src={producto.imagen!}
                                                    />
                                                    <div className="flex flex-col">
                                                        <span className="text-small">{producto.nombre}</span>
                                                        {/* <span className="text-tiny text-default-400">{user.email}</span> */}
                                                    </div>
                                                </div>
                                            </AutocompleteItem>
                                        )}
                                    </Autocomplete>
                                )
                            }}
                        />
                        <Divider className="mb-1 mt-1" />
                        <Controller
                            control={form.control}
                            name='cantidad'
                            render={({ field: { value, onChange } }) => {
                                return (
                                    <>
                                        <NumberInput
                                            value={value}
                                            onChange={(value) => onChange(Number(value))}
                                            isClearable
                                            isRequired
                                            isWheelDisabled
                                            label="Cantidad"
                                            labelPlacement='inside'
                                            placeholder='P.e. 2'
                                            classNames={{
                                                inputWrapper: "group-data-[focus-visible=true]:outline-foreground",
                                                label: "dark:text-default-800",
                                                input: "dark:text-default-800",
                                                clearButton: "dark:text-red-400",
                                                errorMessage: "dark:text-red-400",
                                            }}
                                        />
                                        {form.formState.errors.cantidad && (
                                            <p className="text-red-500 text-xs mt-1">
                                                {form.formState.errors.cantidad.message}
                                            </p>
                                        )}
                                    </>
                                )
                            }}
                        />
                        <Divider className="mb-1 mt-1" />
                        <Controller
                            control={form.control}
                            name='tipoPagoId'
                            render={({ field: { value, onChange } }) => {
                                return (
                                    <Select
                                        name='tipoPagoId'
                                        className="max-w-xs"
                                        items={tiposDePago}
                                        label="Tipo de pago"
                                        placeholder="Seleccione un tipo de pago"
                                        value={value}
                                        onSelectionChange={(value) => onChange(value.anchorKey)}
                                    >
                                        {(pago) => <SelectItem key={pago.id}>{pago.nombre}</SelectItem>}
                                    </Select>
                                )
                            }}
                        />
                        {/* <Divider className="mb-1 mt-1" /> */}
                        {/* <Controller
                            control={form.control}
                            name='tipoComprobanteId'
                            render={({ field: { value, onChange } }) => {
                                return (
                                    <Select
                                        name='tipoComprobanteId'
                                        className="max-w-xs"
                                        items={comprobantesPago}
                                        label="Tipo de comprobante"
                                        placeholder="Seleccione un tipo de comprobante"
                                        value={value}
                                        onSelectionChange={(value) => onChange(Number(value.anchorKey))}
                                    >
                                        {(comprobante) => <SelectItem key={comprobante.id}>{comprobante.nombre}</SelectItem>}
                                    </Select>
                                )
                            }}
                        /> */}
                        <Button className="mt-6 w-full" type="submit" variant='solid' color='success'>
                            Agregar a la cuenta
                        </Button>
                    </form>
                    {/* </Form> */}
                </div>
            </div>
        )
        :
        (
            // TODO: cambiar los botones dependiendo de la condicion de la habitacion
            // habitacion esta disponible
            // ?
            renderButton(room.estado!, isReservadaHoy)
            //     <Button fullWidth variant="solid" color="success">
            //         Pagar
            //     </Button>
            // </>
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
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/50">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                </div>
            ) : null}
            <Tooltip
                delay={1200}
                content={
                    <div className="px-1 py-2 max-w-xl">
                        <div className="text-small font-bold">Precio: S/{room.precio}</div>
                        <div className="text-small font-bold">Tipo: {room.tipoHabitacion.nombre}</div>
                        <div className="text-tiny font-bold">Capacidad: <span className='font-normal'>{room.capacidad} persona(s)</span></div>
                        <div className="text-tiny font-bold">Descripción: <span className='font-normal'>{room.descripcion}</span></div>
                        {room.estado === 'ocupado' ? <div className="text-tiny font-bold"> Estancia: {room.estadias![0].fechaEntrada.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })} - {room.estadias![0].fechaSalida.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}</div> : null}
                        <div className='font-bold'>Servicios:</div>
                        <div className='flex gap-1 flex-wrap'>
                            {room.amenitiesHabitacion?.map((amenity) => (
                                <Chip className='text-tiny' key={amenity.id} variant="solid" color='success'>
                                    {amenity.amenities?.nombre || ''}
                                </Chip>
                            ))}
                        </div>
                    </div>
                }
            >
                <Card
                    key={room.id}
                    className={cn(
                        "relative w-full max-w-[400px] pb-[120px] rounded-2xl cursor-pointer hover:scale-101 hover:transition-transform hover:duration-300",
                        room.estado === "libre" ? "bg-lime-400" : "",
                        room.estado === "ocupado" ? "bg-red-500" : "",
                        room.estado === "mantenimiento" ? "bg-amber-400" : "",
                        isReservadaHoy ? "bg-pink-400" : "",
                        room.estado === "limpieza" ? "bg-cyan-400" : "",
                    )}
                >
                    {
                        room.estado === "libre" || room.estado === "limpieza" || room.estado === "mantenimiento"
                            ?
                            null
                            :
                            <Button
                                className="absolute right-4 top-8 z-10 bg-red-700"
                                isIconOnly={isOpen}
                                radius="full"
                                size="sm"
                                // disabled={true}
                                onPress={() => setIsOpen((prev) => !prev)}
                            >
                                {isOpen ? <Icon icon="ci:close-sm" width={24} /> : "Extra"}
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
                        {/* <div className='absolute bottom-12 z-0'>
                            {room.amenitiesHabitacion?.map((amenity) => (
                                <Chip key={amenity.id} variant="faded">
                                    {amenity.amenities?.nombre || ''}
                                </Chip>
                            ))}
                        </div> */}
                    </CardBody>
                    <CardFooter
                        className={cn(
                            "absolute bottom-0 h-[120px] overflow-visible px-6 duration-300 ease-in-out transition-height bg-zinc-950 flex gap-2",
                            {
                                "h-full": isOpen,
                                "border-t-1 border-default-100": !isOpen,
                            },
                        )}
                    >
                        {content}
                    </CardFooter>
                </Card>
            </Tooltip>
        </div>
    )
}

export default RoomDown
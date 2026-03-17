'use client';

//import { Form } from '@heroui/form';
import { addToast, Autocomplete, AutocompleteItem, Button, Card, CardBody, CardFooter, cn, Divider, NumberInput, Select, SelectItem } from '@heroui/react';
import { Icon } from '@iconify/react';
import React, { useEffect, useState } from 'react'
// import { PlaceItem } from './place-list-item';
import Image from 'next/image';
import { Habitacion, Producto, TipoComprobante, TipoPago } from '@/interfaces';
import { useRouter } from 'next/navigation';
// import { reservationStore } from '@/store/reservationStore';
import MaintainButton from './MaintainButton';
import { Controller, useForm } from 'react-hook-form';
// import { ChevronDownIcon } from '@heroicons/react/24/outline';
import z from 'zod';
import { crearExtraSchema } from '@/types/crear-extra-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { crearExtraAction } from '@/server/actions/hospedaje/crear-extra-action';
//import { tipoComprobantePago } from '@/server/schema';


const Room = ({ room, reservadasHoy, reservasIdWithRoom, productos, tiposDePago, comprobantesPago }: { room: Habitacion; reservadasHoy?: number[]; reservasIdWithRoom?: { room: number, id: string }[]; productos: Producto[]; tiposDePago: TipoPago[]; comprobantesPago: TipoComprobante[] }) => {
    const tipoCliente = [
        { value: 'local', label: 'Local' },
        { value: 'personal', label: 'Personal' },
        { value: 'turista', label: 'Turista' },
    ]
    const [loading, setLoading] = useState(false);
    // console.log(room);
    const [isOpen, setIsOpen] = React.useState<boolean>(false);
    // const { setCurrentIdRoom, setRoomNumber, setIndice, setPrecio } = reservationStore();
    const router = useRouter();
    const reservaId = reservasIdWithRoom?.find((reserva) => reserva.room === room.numero)?.id;
    const isReservadaHoy = reservadasHoy?.includes(room.numero) && room.estado !== 'ocupado';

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
    // console.log(isReservadaHoy);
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
    // TODO: submit para agregar adicionales a la habitacion
    const onSubmit = (data: z.infer<typeof crearExtraSchema>) => {
        // console.log(data);
        execute(data);
    };

    // TODO: crear la implementacion de un verificador que permita cambiar el estado de la habitacion, dependiendo en q estado este la habitacion segun la fecha.
    useEffect(() => {
        // verificar estado de la habitacion
        const fechaActual = new Date();
        return () => {
        }
    }, [])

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
                                if (!reservaId) return;
                                router.push(`/dashboard/recepcion/reservado?roomId=${room.id}&reservaId=${reservaId}`)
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

    const content = isOpen ? (
        <div className="h-full w-full items-start justify-center overflow-auto px-4 pb-24 pt-20 ">
            <div className="flex flex-col gap-2">
                <h1 className="text-medium font-semibold text-white">N° {room.numero}</h1>
                <Divider className="mb-1 mt-1" />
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
                                        labelPlacement='outside'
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
                    <Divider className="mb-1 mt-1" />
                    <Controller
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
                    />
                    <>
                        {/* <Controller
                            control={form.control}
                            name='tipoCliente'
                            render={({ field: { value, onChange } }) => (
                                <>
                                    <label htmlFor="tipoCliente" className="block text-xs font-medium text-gray-900 dark:text-white">
                                        Tipo de cliente
                                    </label>
                                    <div className="mt-2 grid grid-cols-1">
                                        <select
                                            name="tipoCliente"
                                            className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-white py-1.5 pr-8 pl-3 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:*:bg-gray-800 dark:focus-visible:outline-indigo-500"
                                            onChange={onChange}
                                            // onSelect={onChange}
                                            value={value}
                                        >
                                            <option value="" disabled>seleccione el tipo de cliente</option>
                                            {tipoCliente.map((cliente) => (
                                                <option key={cliente.value} value={cliente.value}>{cliente.label}</option>
                                            ))}
                                        </select>
                                        <ChevronDownIcon
                                            aria-hidden="true"
                                            className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-500 sm:size-4 dark:text-gray-400"
                                        />
                                    </div>
                                </>
                            )}

                        /> */}
                    </>

                    <Button className="mt-6 w-full" type="submit" variant='solid' color='success'>
                        Agregar e imprimir
                    </Button>
                </form>
                {/* </Form> */}
            </div>
        </div>
    ) : (
        // TODO: cambiar los botones dependiendo de la condicion de la habitacion
        // habitacion esta disponible
        // ?
        renderButton(room.estado!, isReservadaHoy)
        //     <Button fullWidth variant="solid" color="success">
        //         Pagar
        //     </Button>
        // </>
    );

    // console.log(form.formState.errors);
    // console.log(props);
    return (
        <div>
            {/* make a loading */}
            {status === 'executing' ? (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/50">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                </div>
            ) : null}
            <Card
                key={room.id}
                className={cn(
                    "relative w-full max-w-[400px] pb-[120px] rounded-2xl cursor-pointer hover:scale-101 hover:transition-transform hover:duration-300",
                    room.estado === "libre" ? "bg-lime-400" : "",
                    room.estado === "ocupado" ? "bg-red-500" : "",
                    room.estado === "mantenimiento" ? "bg-amber-400" : "",
                    isReservadaHoy ? "bg-pink-400" : "",
                    room.estado === "limpieza" ? "bg-cyan-400" : ""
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
                    <div className='bg-transparent rounded-2xl overflow-hidden'>
                        <Image loading='eager' width={0} height={0} sizes='100vw' src="/img/room-nobg.png" alt="habitacion" className='size-full rounded-2xl absolute top-0 left-0' />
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
        </div>
    );
}

export default Room
'use client';

import { SVGProps } from 'react'
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Button,
    useDisclosure,
    Input,
    DateRangePicker,
    NumberInput,
    Select,
    SelectItem,
    Tooltip,
} from "@heroui/react";

import { reservationStore } from '@/store/reservationStore';
import { getLocalTimeZone, now, today } from "@internationalized/date";
import { TipoDocumento, TipoPago } from '@/interfaces';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { getInfoDNI, getInfoRUC, getInfoUserFromDB } from '@/server/actions/get-info-reservante';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { crearReservaSchema } from '@/types/crear-reserva-schema';
import { zodResolver } from '@hookform/resolvers/zod';

export const MailIcon = (props: SVGProps<SVGSVGElement>) => {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            focusable="false"
            height="1em"
            role="presentation"
            viewBox="0 0 24 24"
            width="1em"
            {...props}
        >
            <path
                d="M17 3.5H7C4 3.5 2 5 2 8.5V15.5C2 19 4 20.5 7 20.5H17C20 20.5 22 19 22 15.5V8.5C22 5 20 3.5 17 3.5ZM17.47 9.59L14.34 12.09C13.68 12.62 12.84 12.88 12 12.88C11.16 12.88 10.31 12.62 9.66 12.09L6.53 9.59C6.21 9.33 6.16 8.85 6.41 8.53C6.67 8.21 7.14 8.15 7.46 8.41L10.59 10.91C11.35 11.52 12.64 11.52 13.4 10.91L16.53 8.41C16.85 8.15 17.33 8.2 17.58 8.53C17.84 8.85 17.79 9.33 17.47 9.59Z"
                fill="currentColor"
            />
        </svg>
    );
};

export const LockIcon = (props: SVGProps<SVGSVGElement>) => {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            focusable="false"
            height="1em"
            role="presentation"
            viewBox="0 0 24 24"
            width="1em"
            {...props}
        >
            <path
                d="M12.0011 17.3498C12.9013 17.3498 13.6311 16.6201 13.6311 15.7198C13.6311 14.8196 12.9013 14.0898 12.0011 14.0898C11.1009 14.0898 10.3711 14.8196 10.3711 15.7198C10.3711 16.6201 11.1009 17.3498 12.0011 17.3498Z"
                fill="currentColor"
            />
            <path
                d="M18.28 9.53V8.28C18.28 5.58 17.63 2 12 2C6.37 2 5.72 5.58 5.72 8.28V9.53C2.92 9.88 2 11.3 2 14.79V16.65C2 20.75 3.25 22 7.35 22H16.65C20.75 22 22 20.75 22 16.65V14.79C22 11.3 21.08 9.88 18.28 9.53ZM12 18.74C10.33 18.74 8.98 17.38 8.98 15.72C8.98 14.05 10.34 12.7 12 12.7C13.66 12.7 15.02 14.06 15.02 15.72C15.02 17.39 13.67 18.74 12 18.74ZM7.35 9.44C7.27 9.44 7.2 9.44 7.12 9.44V8.28C7.12 5.35 7.95 3.4 12 3.4C16.05 3.4 16.88 5.35 16.88 8.28V9.45C16.8 9.45 16.73 9.45 16.65 9.45H7.35V9.44Z"
                fill="currentColor"
            />
        </svg>
    );
};

const ModalFormReserva = ({ tiposDocumento, tiposPago }: { tiposDocumento: TipoDocumento[], tiposPago: TipoPago[] }) => {
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const { openForm, setOpenForm, cleanCurrentRoom, cleanRoomNumber, roomNumber, cleanPrecio, precio } = reservationStore();
    // let date = fromDate(new Date(), 'America/Los_Angeles');

    const handleClose = () => {
        setOpenForm(false);
        cleanCurrentRoom();
        cleanRoomNumber();
        cleanPrecio();
    }

    const handleSearch = async (typo: string, documento: string) => {
        switch (typo) {
            case 'normal':
                await getInfoUserFromDB(documento);
                break;
            case 'dni':
                await getInfoDNI(documento);
                break;
            case 'ruc':
                await getInfoRUC(documento);
                break;

            default:
                break;
        }
    }

    const { register, handleSubmit, control } = useForm<z.infer<typeof crearReservaSchema>>({
        resolver: zodResolver(crearReservaSchema),
        defaultValues: {
            fechaEntradaSalida: '',
            habitacionId: '',
            tipoDocumentoId: '',
            tipoPagoId: '',
            total: 0,//lo que debe pagar el cliente
            adelanto: 0,
            tipoHuespedEnum: 'natural',
            numeroDocumento: '',
            nombreCompleto: '',
            telefono: 0,
            email: '',
            direccion: '',
            observation: '',
            agenciaViaje: '',
            horaRecojo: '',
            horaEntrada: '',
        }
    });

    const onSubmit = (data: z.infer<typeof crearReservaSchema>) => {
        console.log(data);
    }

    return (
        <>
            <Modal
                backdrop='blur'
                isOpen={openForm}
                placement="top-center"
                onOpenChange={onOpenChange}
                scrollBehavior='inside'
                onClose={() => {
                    setOpenForm(false);
                    cleanCurrentRoom();
                    cleanRoomNumber();
                    cleanPrecio();
                    document.querySelector('body')!.style.overflowY = 'scroll';
                    document.querySelector('body')!.style.height = '100%';
                }}
                className='md:max-w-lg w-full'
            >
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1">Reservar habitación {roomNumber}</ModalHeader>
                            <ModalBody className='pb-10'>
                                <form
                                    onSubmit={handleSubmit(onSubmit)}
                                    className="w-full max-w-xl flex flex-col gap-4"
                                >
                                    <Controller
                                        name='fechaEntradaSalida'
                                        control={control}
                                        render={({ field: { onChange, value } }) => (
                                            <DateRangePicker
                                                value={value}
                                                onChange={onChange}
                                                hideTimeZone
                                                label="Seleccione el rango de fechas"
                                                visibleMonths={2}
                                                pageBehavior='single'
                                                labelPlacement='outside'
                                                name='fechaEntradaSalida'
                                                size='lg'
                                                defaultValue={{
                                                    start: now(getLocalTimeZone()),
                                                    end: now(getLocalTimeZone()),
                                                }}
                                                minValue={today(getLocalTimeZone())}
                                            />
                                        )}
                                    />

                                    <div className="w-full max-w-xl flex flex-row gap-4">
                                        <NumberInput
                                            isClearable
                                            defaultValue={precio}
                                            label="Precio sugerido"
                                            labelPlacement='outside'
                                            placeholder="Enter the amount"
                                            variant="bordered"
                                            required
                                            classNames={{
                                                clearButton: 'text-red-500',
                                            }}
                                            size='lg'
                                        />
                                    </div>

                                    <div className="w-full max-w-xl flex flex-row gap-4">
                                        <Select
                                            size='lg'
                                            label="Tipo de pago"
                                            placeholder="Seleccione un tipo de pago"
                                            labelPlacement='outside'
                                            name='tipoPagoId'
                                            classNames={{
                                                label: 'text-zinc-950'
                                            }}
                                        >
                                            {tiposPago.map((pag) => (
                                                <SelectItem key={pag.id}>{pag.nombre}</SelectItem>
                                            ))}
                                        </Select>
                                    </div>

                                    <div className="w-full max-w-xl flex gap-4 items-end justify-between">
                                        <NumberInput
                                            isWheelDisabled
                                            className="w-full"
                                            placeholder="Adelanto"
                                            label="Adelanto"
                                            labelPlacement='outside'
                                            minValue={0}
                                            size='lg'
                                            variant="bordered"
                                            name='adelanto'
                                            classNames={{
                                                clearButton: 'text-red-500'
                                            }}
                                        />
                                    </div>

                                    <div className="w-full max-w-xl flex flex-row gap-4">
                                        <Select
                                            size='lg'
                                            name='tipoDocumentoId'
                                            label="Tipo de documento"
                                            placeholder="Seleccione un tipo de documento"
                                            labelPlacement='outside'
                                            classNames={{
                                                label: 'text-zinc-950'
                                            }}
                                        >
                                            {tiposDocumento.map((doc) => (
                                                <SelectItem key={doc.id}>{doc.nombre}</SelectItem>
                                            ))}
                                        </Select>
                                    </div>

                                    <div className="w-full max-w-xl flex gap-4 items-end justify-between">
                                        <Input
                                            className="w-full"
                                            isClearable
                                            label="Número de documento"
                                            placeholder="P.e: 12345678"
                                            type="text"
                                            variant="bordered"
                                            size='lg'
                                            name='numeroDocumento'
                                            labelPlacement='outside'
                                            classNames={{
                                                clearButton: 'text-red-500'
                                            }}
                                        />
                                        <Tooltip content="Buscar documento" showArrow={true}>
                                            <Button size='lg' variant="bordered" onPress={() => handleSearch('', '')}>
                                                <MagnifyingGlassIcon className="size-5 text-zinc-950" />
                                            </Button>
                                        </Tooltip>
                                    </div>

                                    <div className="w-full max-w-xl flex gap-4 items-end justify-between">
                                        <Input
                                            className="w-full"
                                            placeholder="Teléfono"
                                            label="Teléfono"
                                            labelPlacement='outside'
                                            size='lg'
                                            name='telefono'
                                            type='tel'
                                            variant="bordered"
                                            classNames={{
                                                clearButton: 'text-red-500'
                                            }}
                                        />
                                    </div>
                                    <div className="w-full max-w-xl flex gap-4 items-end justify-between">
                                        <Input
                                            className="w-full"
                                            placeholder="Dirección"
                                            label="Dirección"
                                            labelPlacement='outside'
                                            size='lg'
                                            type='text'
                                            variant="bordered"
                                            name='direccion'
                                            classNames={{
                                                clearButton: 'text-red-500'
                                            }}
                                        />
                                    </div>

                                    <div className="w-full max-w-xl flex gap-4 items-end justify-between">
                                        <Input
                                            endContent={
                                                <MailIcon className="text-2xl text-default-400 pointer-events-none shrink-0" />
                                            }
                                            label="Email"
                                            placeholder="Ingrese su correo electrónico"
                                            size='lg'
                                            labelPlacement='outside'
                                            variant="bordered"
                                            classNames={{
                                                clearButton: 'text-red-500'
                                            }}
                                            type='email'
                                        />

                                    </div>
                                </form>

                            </ModalBody>
                            <ModalFooter>
                                <Button color="danger" variant="bordered" onPress={handleClose}>
                                    Cancelar
                                </Button>
                                <Button color="success" type='submit' className='text-white'>
                                    Reservar
                                </Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>        </>
    )
}

export default ModalFormReserva
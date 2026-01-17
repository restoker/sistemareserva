'use client';

import React, { useState } from 'react'
import { addToast, Autocomplete, AutocompleteItem, Avatar, Button, Input, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, SelectItem } from '@heroui/react';
import { TipoDocumento } from '@/interfaces';
import { ChevronDownIcon, PhoneIcon } from '@heroicons/react/24/outline';
import { MagnifyingGlassIcon, UserIcon } from '@heroicons/react/20/solid';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import z from 'zod';
import { newHuespedSchema } from '@/types/new-huesped-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { getInfoDocumento } from '@/server/actions/get-info-reservante';
import { HomeIcon } from '@heroicons/react/24/solid';
import { Pais } from '@/interfaces';

const FormInfoNewHuesped = ({ isOpen, onOpen, onOpenChange, tiposDocumento, paises, append }: { isOpen: boolean, onOpen: () => void, onOpenChange: (open: boolean) => void, tiposDocumento: TipoDocumento[], paises: Pais[], append: (data: z.input<typeof newHuespedSchema>) => void }) => {

    const [loading, setLoading] = useState(false);

    const { reset, formState: { errors }, setValue, handleSubmit, control, watch } = useForm<z.input<typeof newHuespedSchema>>({
        mode: 'all',
        resolver: zodResolver(newHuespedSchema),
        defaultValues: {
            tipoHuesped: 'natural',
            tipoDocumentoId: '',
            nombreCompleto: '',
            numeroDocumento: '',
            telefono: 0,
            email: '',
            direccion: '',
            pais: '',
        }
    })

    // const { fields, append } = useFieldArray({
    //     name: 'huespedes',
    //     rules: {
    //         validate: (value) => {
    //             // Custom validation logic here
    //             if (!value || value.length === 0) {
    //                 return 'At least one item is required';
    //             }
    //             return true; // Return true if valid
    //         },
    //     },
    // });

    const searchDocument = async (tipo: string, numero: string) => {
        setLoading(true);
        const response = await getInfoDocumento(tipo, numero);
        if (!response) {
            setLoading(false);
            return;
        };
        setLoading(false);
        if (response.ok && response.isDNI) {
            setValue('nombreCompleto', `${response.data.nombres} ${response.data.apellidos}`);
        }
        if (response.ok && response.isRuc) {
            setValue('nombreCompleto', response.data.name);
            setValue('direccion', response.data.address || '');
        }
    };

    const onSubmit = (data: z.input<typeof newHuespedSchema>) => {
        // console.log(data);
        append(data);
        reset();
        onOpenChange(false);
    };


    return (
        <Modal isOpen={isOpen} placement="top-center" onOpenChange={onOpenChange}>
            <ModalContent>
                {(onClose) => (
                    <>
                        {loading && <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
                        </div>}
                        <ModalHeader className="flex flex-col gap-1 font-bold text-xl">Información del huesped</ModalHeader>
                        <ModalBody>
                            <form onSubmit={handleSubmit(onSubmit)}>
                                <Controller
                                    control={control}
                                    name='tipoHuesped'
                                    render={({ field: { onChange, value } }) => (
                                        <div className="grid grid-cols-1 relative">
                                            <label className='absolute top-4 z-10 left-0 -translate-y-4 scale-82 transform text-gray-400 duration-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:scale-100 peer-focus:top-2 peer-focus:-translate-y-2 peer-focus:scale-75 text-sm' htmlFor="tipoHuesped">Tipo de huesped</label>
                                            <select
                                                value={value}
                                                onChange={onChange}
                                                id="tipoHuesped"
                                                name="tipoHuesped"
                                                className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-4 pr-8 pl-3 text-base text-zinc-950 outline-1 -outline-offset-1 outline-white/10 *:bg-gray-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-950/40 sm:text-sm/6 bg-white hover:bg-gray-100 border-1 border-zinc-950/20"
                                            >
                                                <option disabled value="">Seleccione un tipo de huesped</option>
                                                <option value="natural">Natural</option>
                                                <option value="juridico">Juridico</option>
                                            </select>
                                            <ChevronDownIcon
                                                aria-hidden="true"
                                                className="pointer-events-none col-start-1 row-start-1 size-5 self-center justify-self-end text-gray-500 sm:size-4"
                                            />
                                        </div>
                                    )}
                                />
                                <Controller
                                    control={control}
                                    name='tipoDocumentoId'
                                    render={({ field: { onChange, value } }) => (
                                        <div className="grid grid-cols-1 relative">
                                            <label className='absolute top-4 z-10 left-0 -translate-y-4 scale-82 transform text-gray-400 duration-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:scale-100 peer-focus:top-2 peer-focus:-translate-y-2 peer-focus:scale-75 text-sm' htmlFor="telefono">Tipo de documento</label>
                                            <select
                                                value={value}
                                                onChange={onChange}
                                                id="tipoDocumentoId"
                                                name="tipoDocumentoId"
                                                className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-4 pr-8 pl-3 text-base text-zinc-950 outline-1 -outline-offset-1 outline-white/10 *:bg-gray-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-950/40 sm:text-sm/6 bg-white hover:bg-gray-100 border-1 border-zinc-950/20"
                                            >
                                                <option disabled value="">Seleccione un tipo de documento</option>
                                                {tiposDocumento.map((tipo) => (
                                                    <option key={tipo.id} value={tipo.id}>{tipo.nombre}</option>
                                                ))}
                                            </select>
                                            <ChevronDownIcon
                                                aria-hidden="true"
                                                className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-950 sm:size-4"
                                            />
                                        </div>
                                    )}
                                />

                                <Controller
                                    control={control}
                                    name='numeroDocumento'
                                    render={({ field: { onChange, value } }) => (
                                        <div className="relative">
                                            <MagnifyingGlassIcon
                                                className="text-2xl text-white shrink-0 size-10 hover:bg-zinc-800 z-30 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer bg-zinc-950 rounded-full p-2"
                                                onClick={async () => {
                                                    if (watch('tipoDocumentoId').length === 0 || watch('tipoDocumentoId') === '') {
                                                        addToast({
                                                            title: 'Error',
                                                            description: 'Debe seleccionar un tipo de documento antes de buscar',
                                                            color: 'warning',
                                                        });
                                                        return;
                                                    }
                                                    await searchDocument(watch('tipoDocumentoId'), watch('numeroDocumento'));
                                                }}
                                            />
                                            <Input
                                                value={value}
                                                onChange={(v) => {
                                                    if (watch('tipoDocumentoId') === '') {
                                                        addToast({
                                                            title: 'Error',
                                                            description: 'Debe seleccionar un tipo de documento antes de ingresar el número de documento',
                                                            color: 'warning',
                                                        });
                                                        onChange('');
                                                        return;
                                                    }
                                                    onChange(v.target.value);
                                                }}
                                                name='numeroDocumento'
                                                label="Número de documento"
                                                placeholder="Ingrese el número de documento"
                                                variant="bordered"
                                                classNames={{
                                                    label: '!text-gray-400'
                                                }}
                                            />
                                        </div>
                                    )}
                                />

                                <Controller
                                    control={control}
                                    name='nombreCompleto'
                                    render={({ field: { onChange, value } }) => (
                                        <Input
                                            value={value}
                                            onChange={onChange}
                                            endContent={
                                                <UserIcon className="text-2xl text-default-400 pointer-events-none shrink-0 size-6" />
                                            }
                                            name='nombreCompleto'
                                            label="Nombre completo"
                                            placeholder="Ingrese el nombre completo"
                                            variant="bordered"
                                            classNames={{
                                                label: '!text-gray-400'
                                            }}
                                        />
                                    )}
                                />

                                <Controller
                                    control={control}
                                    name='telefono'
                                    render={({ field: { onChange, value } }) => (
                                        <div className='relative'>
                                            <label className='absolute top-4 z-10 -translate-y-4 scale-85 transform px-2 text-gray-400 duration-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:scale-100 peer-focus:top-2 peer-focus:-translate-y-2 peer-focus:scale-75 peer-focus:px-2 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 text-sm' htmlFor="telefono">Teléfono</label>
                                            <input
                                                value={String(value)}
                                                onChange={onChange}
                                                id="telefono"
                                                name="telefono"
                                                type="tel"
                                                aria-describedby="price-currency"
                                                className="peer block w-full appearance-none rounded-lg border border-gray-300 bg-transparent px-2.5 pb-2.5 pt-4 text-sm text-gray-900 focus:border-gray-600 focus:outline-none focus:ring-0"
                                                title="Ingrese un número de teléfono de 9 dígitos"
                                                placeholder="923456789"
                                            />
                                            <PhoneIcon
                                                className="text-2xl text-gray-400 shrink-0 size-6 hover:bg-zinc-800 z-30 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                            />
                                        </div>
                                    )}
                                />
                                {errors.telefono && <p className="text-red-500 text-sm">{errors.telefono.message}</p>}

                                <Controller
                                    control={control}
                                    name='email'
                                    render={({ field: { value, onChange } }) => (
                                        <Input
                                            value={value}
                                            onChange={onChange}
                                            endContent={
                                                <MailIcon className="text-2xl text-default-400 pointer-events-none shrink-0 size-6" />
                                            }
                                            label="Email"
                                            name='email'
                                            placeholder="Ingrese el email"
                                            variant="bordered"
                                            classNames={{
                                                label: '!text-gray-400'
                                            }}
                                        />
                                    )}
                                />
                                {errors.email && <p className="text-red-500 text-sm mx-2">{errors.email.message}</p>}

                                <Controller
                                    control={control}
                                    name='direccion'
                                    render={({ field: { value, onChange } }) => (
                                        <Input
                                            value={value}
                                            onChange={onChange}
                                            endContent={
                                                <HomeIcon className="text-2xl text-default-400 pointer-events-none shrink-0 size-6" />
                                            }
                                            label="direccion"
                                            name='direccion'
                                            placeholder="Ingrese la dirección"
                                            variant="bordered"
                                            classNames={{
                                                label: '!text-gray-400'
                                            }}
                                        />
                                    )}
                                />

                                <Controller
                                    control={control}
                                    name='pais'
                                    render={({ field: { value, onChange } }) => (
                                        <Autocomplete
                                            className="w-full border-2 border-gray-300 rounded-2xl"
                                            label="Select country"
                                            onSelectionChange={(value) => {
                                                console.log(value);
                                                onChange(value)
                                            }}
                                            defaultItems={paises}
                                            value={value}
                                            classNames={{
                                                clearButton: 'bg-red-400 text-white hover:!bg-red-500'
                                            }}
                                        >
                                            {(item) => <AutocompleteItem
                                                key={item.id}
                                                startContent={
                                                    <Avatar alt={item.nombre} className="w-6 h-6" src={`https://flagcdn.com/${item.id.toLowerCase()}.svg`} />
                                                }
                                            >
                                                {item.nombre}
                                            </AutocompleteItem>}
                                            {/* {paises.map((pais) => (
                                                <AutocompleteItem
                                                    key={pais.id}
                                                    startContent={
                                                        <Avatar alt={pais.nombre} className="w-6 h-6" src={`https://flagcdn.com/${pais.id.toLowerCase()}.svg`} />
                                                    }
                                                    classNames={{
                                                        base: 'rounded-2xl',
                                                    }}
                                                >
                                                    {pais.nombre}
                                                </AutocompleteItem>
                                            ))} */}
                                        </Autocomplete>
                                    )}
                                />

                            </form>
                        </ModalBody>
                        <ModalFooter>
                            <Button className='bg-red-500 text-white' variant="flat" onPress={onClose}>
                                Cancelar
                            </Button>
                            {<Button
                                type='submit'
                                className='bg-lime-400 text-zinc-950'
                                onPress={() => handleSubmit(onSubmit)()}
                            >
                                Agregar
                            </Button>}
                        </ModalFooter>
                    </>
                )}
            </ModalContent>
        </Modal >
    )
}

export default FormInfoNewHuesped

const MailIcon = (props: React.SVGProps<SVGSVGElement>) => {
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

const LockIcon = (props: React.SVGProps<SVGSVGElement>) => {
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
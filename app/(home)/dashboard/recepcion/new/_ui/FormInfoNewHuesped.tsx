'use client';

import React, { useState } from 'react'
import { addToast, Autocomplete, AutocompleteItem, Avatar, Button, Input, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, NumberInput } from '@heroui/react';
import { TipoDocumento } from '@/interfaces';
import { PhoneIcon } from '@heroicons/react/24/outline';
import { CurrencyDollarIcon, MagnifyingGlassIcon, UserIcon } from '@heroicons/react/20/solid';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { newHuespedSchema } from '@/types/new-huesped-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { getInfoDocumento } from '@/server/actions/get-info-reservante';
import { HomeIcon } from '@heroicons/react/24/solid';
import { Pais } from '@/interfaces';
import 'react-phone-number-input/style.css'
import { formatPhoneNumberIntl } from 'react-phone-number-input'
// import PhoneInputInput, { Country } from 'react-phone-number-input/input'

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
            telefono: '',
            email: '',
            direccion: '',
            pais: '',
            saldo: 0,
        }
    })

    const searchDocument = async (tipo: string, numero: string) => {
        setLoading(true);
        const response = await getInfoDocumento(tipo, numero);
        // console.log(response);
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
        if (response.ok && response.isCurrent) {
            setValue('nombreCompleto', response.data.nombreCompleto);
            setValue('direccion', response.data.direccion || '');
            setValue('email', response.data.email || '');
            setValue('telefono', response.data.telefono || '');
        }
    };

    const onSubmit = (data: z.input<typeof newHuespedSchema>) => {
        const formattedPhone = formatPhoneNumberIntl(String(data.telefono));
        // console.log(da);
        // console.log(formattedPhone);
        // console.log(data);
        append(data);
        reset();
        onOpenChange(false);
    };


    return (
        <Modal isOpen={isOpen} className='absolute z-40' placement="top-center" onOpenChange={onOpenChange}>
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
                                        <div className="flex flex-col relative py-1">
                                            <label className=' transform text-gray-800 duration-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:scale-100 peer-focus:top-2 peer-focus:-translate-y-2 peer-focus:scale-75 text-xs' htmlFor="tipoHuesped">Tipo de huesped <span className="text-red-500 text-md">*</span></label>
                                            <select
                                                value={value}
                                                onChange={onChange}
                                                id="tipoHuesped"
                                                name="tipoHuesped"
                                                className="col-start-1 row-start-1 w-full rounded-md py-1 text-base text-zinc-950 outline-1 -outline-offset-1 outline-white/10 *:bg-gray-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-950/40 sm:text-sm/6 bg-white hover:bg-gray-100 border-1 border-zinc-950/20"
                                            >
                                                <option disabled value="">Seleccione un tipo de huesped</option>
                                                <option value="natural">Natural</option>
                                                <option value="juridico">Juridico</option>
                                            </select>
                                        </div>
                                    )}
                                />

                                <Controller
                                    control={control}
                                    name='tipoDocumentoId'
                                    render={({ field: { onChange, value } }) => (
                                        <div className="flex flex-col relative py-1">
                                            <label className='text-xs text-gray-800 duration-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:scale-100 peer-focus:top-2 peer-focus:-translate-y-2 peer-focus:scale-75' htmlFor="telefono">Tipo de documento <span className="text-red-500 text-md">*</span></label>
                                            <select
                                                value={value}
                                                onChange={onChange}
                                                id="tipoDocumentoId"
                                                name="tipoDocumentoId"
                                                className="col-start-1 row-start-1 w-full  rounded-md py-1 text-base text-zinc-950 outline-1 -outline-offset-1 outline-white/10 *:bg-gray-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-950/40 sm:text-sm/6 bg-white hover:bg-gray-100 border-1 border-zinc-950/20"
                                            >
                                                <option disabled value="">Seleccione un tipo de documento</option>
                                                {tiposDocumento.map((tipo) => (
                                                    <option key={tipo.id} value={tipo.id}>{tipo.nombre}</option>
                                                ))}
                                            </select>
                                            {/* <ChevronDownIcon
                                                aria-hidden="true"
                                                className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-950 sm:size-4"
                                            /> */}
                                        </div>
                                    )}
                                />
                                {/* numero. documento */}
                                <Controller
                                    control={control}
                                    name='numeroDocumento'
                                    render={({ field: { onChange, value } }) => (
                                        <div className="relative py-1">
                                            <MagnifyingGlassIcon
                                                className="text-2xl text-white shrink-0 size-7 hover:bg-zinc-800 z-30 absolute right-3 top-10.5 -translate-y-1/2 cursor-pointer bg-zinc-950/50 rounded-full p-2"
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
                                                labelPlacement='outside'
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
                                                size='sm'
                                                placeholder="Ingrese el número de documento"
                                                variant="bordered"
                                                classNames={{
                                                    label: '!text-gray-800 text-xs font-light',
                                                }}
                                                isRequired
                                            />
                                        </div>
                                    )}
                                />
                                {/* nombre */}
                                <Controller
                                    control={control}
                                    name='nombreCompleto'
                                    render={({ field: { onChange, value } }) => (
                                        <Input
                                            labelPlacement='outside'
                                            value={value}
                                            onChange={onChange}
                                            endContent={
                                                <UserIcon className="text-2xl text-default-400 pointer-events-none shrink-0 size-4" />
                                            }
                                            size='sm'
                                            name='nombreCompleto'
                                            label="Nombre completo"
                                            placeholder="Ingrese el nombre completo"
                                            variant="bordered"
                                            classNames={{
                                                label: '!text-gray-800 text-xs font-light'
                                            }}
                                            isRequired
                                        />
                                    )}
                                />

                                {/* saldo */}
                                <Controller
                                    control={control}
                                    name='saldo'
                                    render={({ field: { onChange, value } }) => (
                                        <NumberInput
                                            value={value}
                                            readOnly
                                            size='sm'
                                            labelPlacement='outside'
                                            endContent={
                                                <CurrencyDollarIcon className="text-2xl text-default-400 pointer-events-none shrink-0 size-6" />
                                            }
                                            name='saldo'
                                            label="Saldo huesped"
                                            disabled
                                            placeholder="Ingrese el saldo"
                                            variant="bordered"
                                            classNames={{
                                                label: '!text-gray-400'
                                            }}
                                        />
                                    )}
                                />

                                {/* pais */}
                                <Controller
                                    control={control}
                                    name='pais'
                                    render={({ field: { value, onChange } }) => (
                                        <Autocomplete
                                            size='sm'
                                            labelPlacement='outside'
                                            // className="w-full border-2 border-gray-300 rounded-2xl"
                                            label="Select country"
                                            onSelectionChange={(value) => {
                                                // console.log(value);
                                                if (value) {

                                                }
                                                onChange(value);
                                                // setValue
                                            }}
                                            defaultItems={paises}
                                            value={value}
                                            classNames={{
                                                clearButton: 'bg-red-400 text-white hover:!bg-red-500 size-3 rounded-full',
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

                                {/* <Controller
                                    control={control}
                                    name='telefono'
                                    render={({ field: { onChange, value } }) => (
                                        <div className='relative'>
                                            <label className='absolute top-4 z-10 -translate-y-4 scale-85 transform px-2 text-gray-400 duration-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:scale-100 peer-focus:top-2 peer-focus:-translate-y-2 peer-focus:scale-75 peer-focus:px-2 peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 text-sm' htmlFor="telefono">Teléfono</label>
                                            <PhoneInput
                                                className='rounded-2xl py-4 border-2 border-gray-400 px-2'
                                                international
                                                countryCallingCodeEditable={false}
                                                value={value as string}
                                                onChange={(value) => {
                                                    console.log(value);
                                                    // const formatted = formatPhoneNumberIntl(value);
                                                    onChange(value);
                                                }}
                                                autoComplete="tel"
                                                defaultCountry="US"
                                                country={watch('pais')}
                                            />
                                        </div>
                                    )}
                                /> */}

                                <Controller
                                    control={control}
                                    name='telefono'
                                    render={({ field: { onChange, value } }) => (
                                        <div className='relative'>
                                            <label className='text-xs text-gray-800 duration-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:scale-100 peer-focus:top-2 peer-focus:-translate-y-2 peer-focus:scale-75' htmlFor="telefono">Teléfono <span className='text-red-500'>*</span></label>
                                            <input
                                                value={String(value)}
                                                onChange={(e) => onChange(String(e.target.value))}
                                                id="telefono"
                                                name="telefono"
                                                type="tel"
                                                aria-describedby="price-currency"
                                                className="peer block w-full appearance-none rounded-lg border border-gray-300 bg-transparent px-2.5 py-1 text-sm text-gray-900 focus:border-gray-600 focus:outline-none focus:ring-0"
                                                title="Ingrese un número de teléfono de 9 dígitos"
                                                placeholder="923456789"
                                            />
                                            <PhoneIcon
                                                className="text-2xl text-gray-400 shrink-0 size-5 hover:bg-zinc-800 z-30 absolute right-3 top-7 pointer-events-none"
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
                                            value={value || ''}
                                            onChange={onChange}
                                            size='sm'
                                            labelPlacement='outside'
                                            endContent={
                                                <MailIcon className="text-2xl text-default-400 pointer-events-none shrink-0 size-6" />
                                            }
                                            label="Email  (opcional)"
                                            name='email'
                                            placeholder="Ingrese el email"
                                            variant="bordered"
                                            classNames={{
                                                label: '!text-gray-800'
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
                                            size='sm'
                                            labelPlacement='outside'
                                            endContent={
                                                <HomeIcon className="text-2xl text-default-400 pointer-events-none shrink-0 size-6" />
                                            }
                                            label="direccion (opcional)"
                                            name='direccion'
                                            placeholder="Ingrese la dirección"
                                            variant="bordered"
                                            classNames={{
                                                label: '!text-gray-800'
                                            }}
                                        />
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

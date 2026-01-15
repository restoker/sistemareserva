'use client';

import React from 'react'
import { Button, Checkbox, Input, Link, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from '@heroui/react';
import { TipoDocumento } from '@/interfaces';
import { ChevronDownIcon, PhoneIcon } from '@heroicons/react/24/outline';
import { MagnifyingGlassIcon, UserIcon } from '@heroicons/react/20/solid';

const FormInfoNewHuesped = ({ isOpen, onOpen, onOpenChange, tiposDocumento }: { isOpen: boolean, onOpen: () => void, onOpenChange: (open: boolean) => void, tiposDocumento: TipoDocumento[] }) => {
    const [tipoDocumentoId, setTipoDocumentoId] = React.useState('');
    const [numeroDocumento, setNumeroDocumento] = React.useState('');
    const [email, setEmail] = React.useState('');
    const [direccion, setDireccion] = React.useState('');
    const [telefono, setTelefono] = React.useState('');
    const [nombre, setNombre] = React.useState('');

    const onChange = (e: React.ChangeEvent<HTMLSelectElement>) => setTipoDocumentoId(e.target.value);
    const onChange2 = (e: React.ChangeEvent<HTMLInputElement>) => setNumeroDocumento(e.target.value);
    const onChange3 = (e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value);
    const onChange4 = (e: React.ChangeEvent<HTMLInputElement>) => setDireccion(e.target.value);
    const onChange5 = (e: React.ChangeEvent<HTMLInputElement>) => setTelefono(e.target.value);
    const onChange6 = (e: React.ChangeEvent<HTMLInputElement>) => setNombre(e.target.value);

    const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        console.log(tipoDocumentoId, numeroDocumento, email, direccion, telefono);
    };

    return (
        <Modal isOpen={isOpen} placement="top-center" onOpenChange={onOpenChange}>
            <ModalContent>
                {(onClose) => (
                    <>
                        <ModalHeader className="flex flex-col gap-1">Información del huesped</ModalHeader>
                        <ModalBody>
                            <form onSubmit={onSubmit}>
                                <div className="grid grid-cols-1">
                                    <select
                                        id="tipoDocumentoId"
                                        name="tipoDocumentoId"
                                        value={tipoDocumentoId}
                                        onChange={onChange}
                                        className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2 pr-8 pl-3 text-base text-zinc-950 outline-1 -outline-offset-1 outline-white/10 *:bg-gray-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-950/40 sm:text-sm/6 bg-white hover:bg-gray-100 border-1 border-zinc-950/20"
                                    >
                                        <option value="">Seleccione un tipo de documento</option>
                                        {tiposDocumento.map((tipo) => (
                                            <option key={tipo.id} value={tipo.id}>{tipo.nombre}</option>
                                        ))}
                                    </select>
                                    <ChevronDownIcon
                                        aria-hidden="true"
                                        className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-950 sm:size-4"
                                    />
                                </div>
                                <div className="relative">
                                    <MagnifyingGlassIcon
                                        className="text-2xl text-white shrink-0 size-10 hover:bg-zinc-800 z-30 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer bg-zinc-950 rounded-full p-2"
                                    />
                                    <Input
                                        value={numeroDocumento}
                                        onChange={onChange2}
                                        label="Número de documento"
                                        placeholder="Ingrese el número de documento"
                                        variant="bordered"
                                    />
                                </div>
                                <Input
                                    value={nombre}
                                    onChange={onChange6}
                                    endContent={
                                        <UserIcon className="text-2xl text-default-400 pointer-events-none shrink-0 size-6" />
                                    }
                                    label="Nombre completo"
                                    placeholder="Ingrese el nombre completo"
                                    variant="bordered"
                                />

                                <Input
                                    value={telefono}
                                    onChange={onChange5}
                                    endContent={
                                        <PhoneIcon className="text-2xl text-default-400 pointer-events-none shrink-0 size-6" />
                                    }
                                    type='tel'
                                    label="telefono"
                                    placeholder="Ingrese el telefono"
                                    variant="bordered"
                                />
                                <Input
                                    value={email}
                                    onChange={onChange3}
                                    endContent={
                                        <MailIcon className="text-2xl text-default-400 pointer-events-none shrink-0 size-6" />
                                    }
                                    label="Email"
                                    placeholder="Ingrese el email"
                                    variant="bordered"
                                />
                                <Input
                                    value={direccion}
                                    onChange={onChange4}
                                    endContent={
                                        <LockIcon className="text-2xl text-default-400 pointer-events-none shrink-0 size-6" />
                                    }
                                    label="direccion"
                                    placeholder="Ingrese la dirección"
                                    variant="bordered"
                                />

                                <div className="flex py-2 px-1 justify-between">
                                    <Checkbox
                                        classNames={{
                                            label: "text-small",
                                        }}
                                    >
                                        Remember me
                                    </Checkbox>
                                    <Link color="primary" href="#" size="sm">
                                        Forgot password?
                                    </Link>
                                </div>
                            </form>
                        </ModalBody>
                        <ModalFooter>
                            <Button className='bg-red-500 text-white' variant="flat" onPress={onClose}>
                                Cancelar
                            </Button>
                            <Button className='bg-lime-400 text-zinc-950' onPress={onClose}>
                                Agregar
                            </Button>
                        </ModalFooter>
                    </>
                )}
            </ModalContent>
        </Modal>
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
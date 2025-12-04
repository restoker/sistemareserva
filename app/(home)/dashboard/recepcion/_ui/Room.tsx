'use client';

import { Form } from '@heroui/form';
import { Input } from '@heroui/input';
import { Button, Card, CardBody, CardFooter, CardProps, cn, Divider, Link, NumberInput } from '@heroui/react';
import { Icon } from '@iconify/react';
import React from 'react'
import { PlaceItem } from './place-list-item';
import Image from 'next/image';


const Room = (props: CardProps & { place: PlaceItem }) => {
    const [isOpen, setIsOpen] = React.useState<boolean>(false);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        console.log("handleSubmit");
    };

    const content = isOpen ? (
        <div className="h-full w-full items-start justify-center overflow-auto px-4 pb-24 pt-20">
            <div className="flex flex-col gap-2">
                <h1 className="text-medium font-semibold text-white">N° {props.place.id}</h1>
                <Divider className="mb-1 mt-1" />
                <Form
                    className="w-full"
                    validationBehavior="native"
                    onSubmit={handleSubmit}
                >
                    <Input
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
                    />
                    <Divider className="mb-1 mt-1" />
                    <NumberInput
                        isClearable
                        isRequired
                        minValue={1}
                        classNames={{
                            inputWrapper: "group-data-[focus-visible=true]:outline-foreground",
                            label: "dark:text-default-800",
                            input: "dark:text-default-800",
                            clearButton: "dark:text-red-400",
                            errorMessage: "dark:text-red-400",
                        }}
                    />
                    <Button className="mt-1 w-full" type="submit" variant='solid' color='success'>
                        Agregar
                    </Button>
                </Form>
            </div>
        </div>
    ) : (
        // TODO: cambiar los botones dependiendo de la condicion de la habitacion
        // habitacion esta disponible
        // ?
        <Button fullWidth className="border-small border-white/20 bg-white/10 text-white">
            Reservar ahora
        </Button>
        // : habitacion no esta disponible
        // <>
        //     <Button fullWidth variant="solid" color="warning">
        //         acciones
        //     </Button>
        //     <Button fullWidth variant="solid" color="success">
        //         Pagar
        //     </Button>
        // </>
    );
    // console.log(props);
    return (
        <Card key={props.id} {...props} className="relative w-full max-w-[400px] pb-[120px] rounded-2xl bg-linear-to-b from-lime-400 to-lime-100 cursor-pointer hover:scale-101 hover:transition-transform hover:duration-300">
            <Button
                className="absolute right-4 top-8 z-10 bg-red-700"
                isIconOnly={isOpen}
                radius="full"
                size="sm"
                // TODO: desabilitar si la habitacion esta libre
                // disabled={true}
                onPress={() => setIsOpen((prev) => !prev)}
            >
                {isOpen ? <Icon icon="ci:close-sm" width={24} /> : "Extra"}
            </Button>
            <CardBody className="relative min-h-[300px] bg-linear-gradient-to-br from-content1 to-default-100/50 p-8 before:inset-0 before:h-full before:w-full before:content-['']">
                <h1 className="text-black absolute top-8 left-8 z-10 font-extrabold bg-white px-2 rounded-2xl">N° 202</h1>

                <div className='bg-linear-to-b from-blue-400 to-zinc-900 size-full rounded-2xl'>
                    <Image width={0} height={0} sizes='100vw' src="/img/room.webp" alt="habitacion" className='size-full rounded-2xl absolute top-0 left-0' />
                </div>
            </CardBody>
            <CardFooter
                className={cn(
                    "absolute bottom-0 h-[120px] overflow-visible px-6 duration-300 ease-in-out transition-height bg-zinc-800 flex gap-2",
                    {
                        "h-full": isOpen,
                        "border-t-1 border-default-100": !isOpen,
                    },
                )}
            >
                {content}
            </CardFooter>
        </Card>
    );
}

export default Room
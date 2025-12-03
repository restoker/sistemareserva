'use client';

import { Form } from '@heroui/form';
import { Input } from '@heroui/input';
import { Button, Card, CardBody, CardFooter, CardProps, cn, Divider, Link, NumberInput } from '@heroui/react';
import { Icon } from '@iconify/react';
import React from 'react'
import { PlaceItem } from './place-list-item';


const Room = (props: CardProps & { place: PlaceItem }) => {
    const [isOpen, setIsOpen] = React.useState<boolean>(false);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        console.log("handleSubmit");
    };

    const content = isOpen ? (
        <div className="h-full w-full items-start justify-center overflow-scroll px-4 pb-24 pt-20">
            <div className="flex flex-col gap-2">
                <Form className="w-full" validationBehavior="native" onSubmit={handleSubmit}>
                    <Input
                        autoFocus
                        fullWidth
                        isRequired
                        aria-label="nombre del producto"
                        classNames={{
                            inputWrapper: "group-data-[focus-visible=true]:outline-foreground",
                            label: "text-default-400 dark:text-default-500",
                            input: "text-default-400 dark:text-default-500",
                        }}
                        label="nombre del producto"
                        labelPlacement="outside"
                        placeholder="E.g. ACME123"
                    />
                    <Button className="mt-1 w-full" type="submit">
                        Agregar
                    </Button>
                </Form>
            </div>
            <Divider className="mb-2 mt-2" />
            <ul className="flex flex-col gap-1">
                <h1 className='text-lime-400'>Cantidad</h1>
                <NumberInput
                    isClearable
                    isRequired
                    minValue={1}
                    classNames={{
                        inputWrapper: "group-data-[focus-visible=true]:outline-foreground",
                        label: "text-white",
                        input: "text-white",
                        clearButton: "text-red-400",
                        errorMessage: "text-red-400",
                    }}
                />
            </ul>
        </div>
    ) : (
        <ul>
            <li className="flex items-center gap-1">
                <Icon className="text-default-600" icon="ci:check" width={24} />
                <p className="text-small text-default-500">New Acme customer</p>
            </li>
            <li className="flex items-center gap-1">
                <Icon className="text-default-600" icon="ci:check" width={24} />
                <p className="text-small text-default-500">Fewer than 10 employees</p>
            </li>
            <li className="flex items-center gap-1">
                <Icon className="text-default-600" icon="ci:check" width={24} />
                <p className="text-small text-default-500">Affiliated with an Acme partner</p>
            </li>
        </ul>
    );
    console.log(props);
    return (
        <Card key={props.id} {...props} className="relative w-full max-w-[400px] pb-[120px]">
            <Button
                className="absolute right-4 top-8 z-10"
                isIconOnly={isOpen}
                radius="full"
                size="sm"
                onPress={() => setIsOpen((prev) => !prev)}
            >
                {isOpen ? <Icon icon="ci:close-sm" width={24} /> : "Apply"}
            </Button>
            <CardBody className="relative min-h-[300px] bg-linear-gradient-to-br from-content1 to-default-100/50 p-8 before:inset-0 before:h-full before:w-full before:content-['']">
                <h1 className="mb-4 text-white">N 202</h1>
                <h2 className="inline bg-linear-gradient-to-br from-foreground-800 to-foreground-500 bg-clip-text text-6xl font-semibold tracking-tight text-transparent dark:to-foreground-200">
                    Four
                    <br />
                    months
                    <br />
                    free
                </h2>
            </CardBody>
            <CardFooter
                className={cn(
                    "absolute bottom-0 h-[120px] overflow-visible bg-content1 px-6 duration-300 ease-in-out transition-height",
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
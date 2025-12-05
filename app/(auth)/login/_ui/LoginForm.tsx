'use client';

import { Form } from '@heroui/form'
import { Input } from '@heroui/input'
import { useState } from 'react';
import { Icon } from '@iconify/react';
import { Button } from '@heroui/button';
// import { AcmeIcon } from './acme';
import Image from 'next/image';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '@/types/login-schema';
import z from 'zod';
import { loginWithUserAndPasswordAction } from '@/server/actions/login-action';
import { useAction } from "next-safe-action/hooks";
import { addToast } from '@heroui/react';

const LoginForm = () => {
    const [isVisible, setIsVisible] = useState(false);

    const toggleVisibility = () => setIsVisible(!isVisible);

    // const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    //     event.preventDefault();
    //     console.log("handleSubmit");
    // };

    const { handleSubmit, formState: { errors }, control } = useForm<z.infer<typeof loginSchema>>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            username: "",
            password: "",
        },
    });

    const { execute, status } = useAction(loginWithUserAndPasswordAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Bienvenido nuevamente',
                        description: data.msg,
                        timeout: 2000,
                        shouldShowTimeoutProgress: true,
                        variant: 'bordered',
                        color: 'success',
                    })
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg,
                        timeout: 2000,
                        shouldShowTimeoutProgress: true,
                        variant: 'bordered',
                        color: 'danger',
                    })
                }
            }

        },
        onError: ({ error }) => {
            addToast({
                title: 'Error',
                description: error.serverError,
                timeout: 2000,
                shouldShowTimeoutProgress: true,
                variant: 'bordered',
                color: 'danger',
            })
        },
    })

    const onSubmit = (data: z.infer<typeof loginSchema>) => {
        // console.log(data);
        execute(data);
    };

    return (
        // <Form className="flex flex-col gap-3" validationBehavior="native" onSubmit={handleSubmit}>
        //     <Input
        //         isRequired
        //         label="Usuario"
        //         name="email"
        //         placeholder="Ingresa tu usuario"
        //         type="text"
        //         variant="bordered"
        //         classNames={{
        //             label: "!text-white",
        //             description: "text-white",
        //             input: [
        //                 "text-white",
        //                 "placeholder:text-white/60",
        //             ],
        //         }}

        //     />
        //     <Input
        //         isRequired
        //         endContent={
        //             <button type="button" onClick={toggleVisibility}>
        //                 {isVisible ? (
        //                     <Icon
        //                         className="pointer-events-none text-2xl text-default-400"
        //                         icon="solar:eye-closed-linear"
        //                     />
        //                 ) : (
        //                     <Icon
        //                         className="pointer-events-none text-2xl text-default-400"
        //                         icon="solar:eye-bold"
        //                     />
        //                 )}
        //             </button>
        //         }
        //         label="Password"
        //         name="password"
        //         placeholder="Ingresa tu password"
        //         type={isVisible ? "text" : "password"}
        //         variant="bordered"
        //         classNames={{
        //             label: "!text-white",
        //             description: "text-white",
        //             input: [
        //                 "text-white",
        //                 "placeholder:text-white/60",
        //             ],
        //             helperWrapper: "text-white",
        //         }}
        //     />

        //     <Button className="w-full bg-lime-500 mt-10" color="primary" type="submit">
        //         Log In
        //     </Button>
        // </Form>
        <div className="flex h-full w-full items-center justify-center">
            <div className="flex w-full max-w-sm flex-col gap-4 rounded-large">
                <div className="flex flex-col items-center pb-6">
                    <Image width={0} height={0} sizes='100vw' src="/img/logo.svg" alt="Logo" className='h-20 w-auto' />
                    <p className="text-xl font-medium text-amber-400">Bienvenido</p>
                    <p className="text-small text-default-200">Ingresa tus datos para iniciar sesión</p>
                </div>
                <Form className="flex flex-col gap-3" validationBehavior="native" onSubmit={handleSubmit(onSubmit)}>
                    <Controller
                        control={control}
                        name='username'
                        render={({ field }) => (
                            <Input
                                {...field}
                                isRequired
                                label="username"
                                name="username"
                                value={field.value}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                                errorMessage={errors.username?.message}
                                placeholder="Ingresa tu usuario"
                                type="text"
                                variant="bordered"
                                className='dark'
                                classNames={{
                                    label: "!text-white",
                                    description: "text-white",
                                    inputWrapper: "hover:text-white",
                                    input: [
                                        "!text-white",
                                        "placeholder:text-white/60",
                                        ['data-[hover=true]:text-white']
                                    ],
                                }}

                            />
                        )}
                    />

                    <Controller
                        name='password'
                        control={control}
                        render={({ field }) => (
                            <Input
                                {...field}
                                isRequired
                                value={field.value}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                                endContent={
                                    <button type="button" onClick={toggleVisibility}>
                                        {isVisible ? (
                                            <Icon
                                                className="pointer-events-none text-2xl text-default-100"
                                                icon="solar:eye-closed-linear"
                                            />
                                        ) : (
                                            <Icon
                                                className="pointer-events-none text-2xl text-default-100"
                                                icon="solar:eye-bold"
                                            />
                                        )}
                                    </button>
                                }
                                label="Password"
                                name="password"
                                placeholder="Ingresa tu password"
                                type={isVisible ? "text" : "password"}
                                variant="bordered"
                                classNames={{
                                    label: "!text-white",
                                    description: "text-white",
                                    input: [
                                        "text-white",
                                        "placeholder:text-white/60",
                                    ],
                                }}
                                errorMessage={errors.password?.message}
                            />
                        )}
                    />

                    <Button
                        disableRipple
                        className="relative overflow-visible rounded-full hover:-translate-y-px px-12 shadow-sm bg-lime-500 after:content-[''] after:absolute after:rounded-full after:inset-0 after:bg-background/40 after:z-[-1] after:transition after:duration-500! hover:after:scale-150 hover:after:opacity-1 w-full"
                        size="lg"
                        type="submit"
                        disabled={status === "executing"}
                    >
                        Iniciar sesión
                    </Button>
                </Form>

            </div>
        </div>
    )
}

export default LoginForm
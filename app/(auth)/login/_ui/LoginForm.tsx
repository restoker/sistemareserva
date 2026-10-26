'use client';

import { useState } from 'react';
import { Icon } from '@iconify/react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '@/types/login-schema';
import z from 'zod';
import { loginWithUserAndPasswordAction } from '@/server/actions/login-action';
import { useAction } from 'next-safe-action/hooks';
import { addToast, Input, Button, Form } from '@heroui/react';
import { motion, useReducedMotion } from 'framer-motion';

const LoginForm = () => {
    const [isVisible, setIsVisible] = useState(false);
    const shouldReduceMotion = useReducedMotion();

    const toggleVisibility = () => setIsVisible(!isVisible);

    const { handleSubmit, formState: { errors }, control } = useForm<z.infer<typeof loginSchema>>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            username: '',
            password: '',
        },
    });

    const { execute, status } = useAction(loginWithUserAndPasswordAction, {
        onSuccess: ({ data }) => {
            if (data?.ok) {
                addToast({
                    title: 'Acceso autorizado',
                    description: data.msg || 'Bienvenido nuevamente al sistema.',
                    timeout: 2000,
                    shouldShowTimeoutProgress: true,
                    variant: 'flat',
                    color: 'success',
                });

                window.location.href = '/dashboard/';
            } else {
                addToast({
                    title: 'Acceso denegado',
                    description: data?.msg || 'Credenciales no válidas. Verifica tus datos.',
                    timeout: 3000,
                    shouldShowTimeoutProgress: true,
                    variant: 'flat',
                    color: 'danger',
                });
            }
        },
        onError: ({ error }) => {
            addToast({
                title: 'Error de conexión',
                description: error.serverError || 'No se pudo conectar con el servidor.',
                timeout: 3000,
                shouldShowTimeoutProgress: true,
                variant: 'flat',
                color: 'danger',
            });
        },
    });

    const onSubmit = (data: z.infer<typeof loginSchema>) => {
        execute(data);
    };

    const isSubmitting = status === 'executing';

    const itemAnimation = {
        hidden: shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 },
        visible: (custom: number) => ({
            opacity: 1,
            y: 0,
            transition: {
                delay: shouldReduceMotion ? 0 : custom * 0.07,
                duration: 0.4,
                ease: [0.16, 1, 0.3, 1] as const,
            },
        }),
    };

    return (
        <Form
            data-ui="login-form"
            className="flex flex-col gap-5 w-full"
            validationBehavior="native"
            onSubmit={handleSubmit(onSubmit)}
        >
            <motion.div
                custom={1}
                initial="hidden"
                animate="visible"
                variants={itemAnimation}
                className="w-full"
            >
                <Controller
                    control={control}
                    name="username"
                    render={({ field: { value, onChange, onBlur } }) => (
                        <Input
                            isRequired
                            label="Usuario o correo electrónico"
                            labelPlacement="outside"
                            name="username"
                            value={value}
                            onChange={onChange}
                            onBlur={onBlur}
                            errorMessage={errors.username?.message}
                            isInvalid={!!errors.username}
                            placeholder="ej. recepcion@soloriente.pe"
                            type="text"
                            variant="flat"
                            startContent={
                                <Icon
                                    className="text-xl text-zinc-400 pointer-events-none"
                                    icon="solar:user-rounded-linear"
                                />
                            }
                            classNames={{
                                label: "!text-zinc-200 text-sm font-medium",
                                inputWrapper: "bg-[#161922] hover:bg-[#1b1f2b] focus-within:!bg-[#1b1f2b] rounded-xl h-12 transition-colors",
                                input: "!text-white placeholder:!text-zinc-500 text-base",
                                errorMessage: "text-rose-400 text-sm mt-1",
                            }}
                        />
                    )}
                />
            </motion.div>

            <motion.div
                custom={2}
                initial="hidden"
                animate="visible"
                variants={itemAnimation}
                className="w-full"
            >
                <Controller
                    name="password"
                    control={control}
                    render={({ field: { value, onChange, onBlur } }) => (
                        <Input
                            isRequired
                            label="Contraseña"
                            labelPlacement="outside"
                            name="password"
                            value={value}
                            onChange={onChange}
                            onBlur={onBlur}
                            isInvalid={!!errors.password}
                            errorMessage={errors.password?.message}
                            placeholder="Ingresa tu contraseña"
                            type={isVisible ? 'text' : 'password'}
                            variant="flat"
                            startContent={
                                <Icon
                                    className="text-xl text-zinc-400 pointer-events-none"
                                    icon="solar:lock-keyhole-linear"
                                />
                            }
                            endContent={
                                <button
                                    type="button"
                                    onClick={toggleVisibility}
                                    className="rounded-lg p-1.5 text-zinc-400 hover:text-white transition-colors focus:outline-none cursor-pointer"
                                    aria-label={isVisible ? 'Ocultar contraseña' : 'Ver contraseña'}
                                >
                                    <Icon
                                        className="text-xl"
                                        icon={isVisible ? 'solar:eye-closed-linear' : 'solar:eye-linear'}
                                    />
                                </button>
                            }
                            classNames={{
                                label: "!text-zinc-200 text-sm font-medium",
                                inputWrapper: "bg-[#161922] hover:bg-[#1b1f2b] focus-within:!bg-[#1b1f2b] rounded-xl h-12 transition-colors",
                                input: "!text-white placeholder:!text-zinc-500 text-base",
                                errorMessage: "text-rose-400 text-sm mt-1",
                            }}
                        />
                    )}
                />
            </motion.div>

            {/* Submit CTA */}
            <motion.div
                custom={3}
                initial="hidden"
                animate="visible"
                variants={itemAnimation}
                className="w-full pt-1"
            >
                <Button
                    type="submit"
                    size="lg"
                    isLoading={isSubmitting}
                    disabled={isSubmitting}
                    className="w-full rounded-xl bg-amber-400 hover:bg-amber-300 active:bg-amber-500 text-zinc-950 font-semibold h-12 text-base transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSubmitting ? 'Validando credenciales...' : 'Iniciar Sesión'}
                </Button>
            </motion.div>
        </Form>
    );
};

export default LoginForm;
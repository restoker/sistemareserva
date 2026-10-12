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
                    title: 'Acceso Autorizado',
                    description: data.msg || 'Bienvenido nuevamente al sistema.',
                    timeout: 2000,
                    shouldShowTimeoutProgress: true,
                    variant: 'flat',
                    color: 'success',
                });

                window.location.href = '/dashboard/';
            } else {
                addToast({
                    title: 'Acceso Denegado',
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
                title: 'Error de Conexión',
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

    return (
        <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md"
        >
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/80 p-8 sm:p-9 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.85)] backdrop-blur-2xl transition-all">
                {/* Subtle top edge refraction highlight */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-lime-400/40 to-transparent" />

                {/* Header within card */}
                <div className="mb-7 flex flex-col space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-lime-400">
                        <Icon icon="solar:shield-keyhole-bold-duotone" className="text-base text-lime-400" />
                        <span>Portal Administrativo</span>
                    </div>
                    <h2 className="text-2xl font-medium tracking-tight text-white sm:text-3xl">
                        Acceso al Sistema
                    </h2>
                    <p className="text-sm text-zinc-400">
                        Ingresa tus credenciales autorizadas para gestionar reservas y servicios.
                    </p>
                </div>

                {/* Form */}
                <Form
                    className="flex flex-col gap-5"
                    validationBehavior="native"
                    onSubmit={handleSubmit(onSubmit)}
                >
                    <Controller
                        control={control}
                        name="username"
                        render={({ field: { value, onChange, onBlur } }) => (
                            <Input
                                isRequired
                                label="Usuario o Correo"
                                labelPlacement="outside"
                                name="username"
                                value={value}
                                onChange={onChange}
                                onBlur={onBlur}
                                errorMessage={errors.username?.message}
                                isInvalid={!!errors.username}
                                placeholder="ej. administrador"
                                type="text"
                                variant="bordered"
                                startContent={
                                    <Icon
                                        className="text-lg text-zinc-400 pointer-events-none"
                                        icon="solar:user-bold-duotone"
                                    />
                                }
                                classNames={{
                                    label: "!text-zinc-200 text-xs font-medium uppercase tracking-wider",
                                    inputWrapper: "bg-zinc-900/80 border-white/10 hover:border-lime-400/50 data-[hover=true]:border-lime-400/50 group-data-[focus=true]:border-lime-400 group-data-[focus=true]:ring-2 group-data-[focus=true]:ring-lime-400/20 rounded-xl h-12 transition-all shadow-inner",
                                    input: "!text-white placeholder:!text-zinc-500 text-sm autofill:!text-white autofill:shadow-[0_0_0_1000px_#18181b_inset] autofill:[-webkit-text-fill-color:#ffffff!important] autofill:caret-white [&:-webkit-autofill]:[-webkit-text-fill-color:#ffffff!important] [&:-webkit-autofill]:[-webkit-box-shadow:0_0_0_1000px_#18181b_inset!important] [&:-webkit-autofill]:caret-white",
                                    errorMessage: "text-rose-400 text-xs mt-1",
                                }}
                            />
                        )}
                    />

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
                                variant="bordered"
                                startContent={
                                    <Icon
                                        className="text-lg text-zinc-400 pointer-events-none"
                                        icon="solar:lock-password-bold-duotone"
                                    />
                                }
                                endContent={
                                    <button
                                        type="button"
                                        onClick={toggleVisibility}
                                        className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/5 hover:text-white transition-colors focus:outline-none"
                                        aria-label={isVisible ? 'Ocultar contraseña' : 'Ver contraseña'}
                                    >
                                        <Icon
                                            className="text-lg"
                                            icon={isVisible ? 'solar:eye-closed-linear' : 'solar:eye-bold'}
                                        />
                                    </button>
                                }
                                classNames={{
                                    label: "!text-zinc-200 text-xs font-medium uppercase tracking-wider",
                                    inputWrapper: "bg-zinc-900/80 border-white/10 hover:border-lime-400/50 data-[hover=true]:border-lime-400/50 group-data-[focus=true]:border-lime-400 group-data-[focus=true]:ring-2 group-data-[focus=true]:ring-lime-400/20 rounded-xl h-12 transition-all shadow-inner",
                                    input: "!text-white placeholder:!text-zinc-500 text-sm autofill:!text-white autofill:shadow-[0_0_0_1000px_#18181b_inset] autofill:[-webkit-text-fill-color:#ffffff!important] autofill:caret-white [&:-webkit-autofill]:[-webkit-text-fill-color:#ffffff!important] [&:-webkit-autofill]:[-webkit-box-shadow:0_0_0_1000px_#18181b_inset!important] [&:-webkit-autofill]:caret-white",
                                    errorMessage: "text-rose-400 text-xs mt-1",
                                }}
                            />
                        )}
                    />

                    {/* Submit CTA */}
                    <Button
                        type="submit"
                        size="lg"
                        isLoading={isSubmitting}
                        disabled={isSubmitting}
                        className="mt-2 w-full rounded-xl bg-linear-to-r from-lime-400 via-lime-500 to-lime-400 hover:from-lime-300 hover:to-lime-400 text-zinc-950 font-semibold tracking-wide shadow-lg shadow-lime-500/20 active:scale-[0.98] transition-all duration-200 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed h-12 text-sm"
                    >
                        {isSubmitting ? 'Validando credenciales...' : 'Iniciar Sesión'}
                    </Button>
                </Form>

                {/* Footer note within card */}
                <div className="mt-6 flex items-center justify-between border-t border-white/5 pt-4 text-xs text-zinc-500">
                    <span className="flex items-center gap-1.5">
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Servidor en línea
                    </span>
                    <span className="text-zinc-400">Protección SSL 256-bit</span>
                </div>
            </div>
        </motion.div>
    );
};

export default LoginForm;
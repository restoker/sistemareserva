'use client';

import { useState, type CSSProperties } from 'react';
import { Icon } from '@iconify/react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '@/types/login-schema';
import z from 'zod';
import { loginWithUserAndPasswordAction } from '@/server/actions/login-action';
import { useAction } from 'next-safe-action/hooks';
import { addToast, Input, Button, Form } from '@heroui/react';

const LoginForm = () => {
    const [isVisible, setIsVisible] = useState(false);
    const [authError, setAuthError] = useState<string | null>(null);

    const toggleVisibility = () => setIsVisible((prev) => !prev);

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
                setAuthError(null);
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
                const message = data?.msg || 'Credenciales no válidas. Verifica tus datos.';
                setAuthError(message);
                addToast({
                    title: 'Acceso denegado',
                    description: message,
                    timeout: 3000,
                    shouldShowTimeoutProgress: true,
                    variant: 'flat',
                    color: 'danger',
                });
            }
        },
        onError: ({ error }) => {
            const message = error.serverError || 'No se pudo conectar con el servidor.';
            setAuthError(message);
            addToast({
                title: 'Error de conexión',
                description: message,
                timeout: 3000,
                shouldShowTimeoutProgress: true,
                variant: 'flat',
                color: 'danger',
            });
        },
    });

    const onSubmit = (data: z.infer<typeof loginSchema>) => {
        setAuthError(null);
        execute(data);
    };

    const isSubmitting = status === 'executing';

    return (
        <Form
            data-ui="login-form"
            className="flex flex-col gap-5 w-full"
            validationBehavior="native"
            onSubmit={handleSubmit(onSubmit)}
        >
            <div
                className="login-rise w-full"
                style={{ '--rise-delay': '180ms' } as CSSProperties}
            >
                <Controller
                    control={control}
                    name="username"
                    render={({ field: { value, onChange, onBlur } }) => (
                        <Input
                            isRequired
                            label="Usuario"
                            labelPlacement="outside"
                            name="username"
                            value={value}
                            onChange={(e) => {
                                if (authError) setAuthError(null);
                                onChange(e);
                            }}
                            onBlur={onBlur}
                            errorMessage={errors.username?.message}
                            isInvalid={!!errors.username}
                            placeholder="Ej. recepcion"
                            type="text"
                            autoComplete="username"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck="false"
                            variant="flat"
                            radius="none"
                            startContent={
                                <Icon
                                    className="text-lg text-[#4E5851] pointer-events-none shrink-0"
                                    icon="solar:user-rounded-linear"
                                />
                            }
                            classNames={{
                                label: "!text-[#111613] text-sm font-medium pb-1.5 after:hidden",
                                inputWrapper: "login-input-wrapper",
                                input: "!text-[#111613] placeholder:!text-[#5E6861] text-base",
                                errorMessage: "text-[#B91C1C] text-sm mt-1.5 font-medium",
                            }}
                        />
                    )}
                />
            </div>

            <div
                className="login-rise w-full"
                style={{ '--rise-delay': '250ms' } as CSSProperties}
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
                            onChange={(e) => {
                                if (authError) setAuthError(null);
                                onChange(e);
                            }}
                            onBlur={onBlur}
                            isInvalid={!!errors.password}
                            errorMessage={errors.password?.message}
                            placeholder="Ingresa tu contraseña"
                            type={isVisible ? 'text' : 'password'}
                            autoComplete="current-password"
                            variant="flat"
                            radius="none"
                            startContent={
                                <Icon
                                    className="text-lg text-[#4E5851] pointer-events-none shrink-0"
                                    icon="solar:lock-keyhole-linear"
                                />
                            }
                            endContent={
                                <button
                                    type="button"
                                    onClick={toggleVisibility}
                                    className="rounded-[4px] p-1.5 text-[#4E5851] hover:text-[#111613] hover:bg-[#E2E6E3] active:scale-95 transition-[color,background-color,transform] duration-150 cursor-pointer"
                                    aria-label={isVisible ? 'Ocultar contraseña' : 'Ver contraseña'}
                                    aria-pressed={isVisible}
                                >
                                    <Icon
                                        className="text-lg"
                                        icon={isVisible ? 'solar:eye-closed-linear' : 'solar:eye-linear'}
                                    />
                                </button>
                            }
                            classNames={{
                                label: "!text-[#111613] text-sm font-medium pb-1.5 after:hidden",
                                inputWrapper: "login-input-wrapper",
                                input: "!text-[#111613] placeholder:!text-[#5E6861] text-base",
                                errorMessage: "text-[#B91C1C] text-sm mt-1.5 font-medium",
                            }}
                        />
                    )}
                />
            </div>

            {authError && (
                <div
                    role="alert"
                    className="w-full rounded-[4px] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-sm font-medium text-[#991B1B] flex items-center gap-2.5"
                >
                    <Icon
                        icon="solar:danger-circle-linear"
                        className="text-lg shrink-0 text-[#B91C1C]"
                    />
                    <span>{authError}</span>
                </div>
            )}

            <div
                className="login-rise w-full pt-2"
                style={{ '--rise-delay': '320ms' } as CSSProperties}
            >
                <Button
                    type="submit"
                    size="lg"
                    radius="none"
                    isLoading={isSubmitting}
                    disabled={isSubmitting}
                    className="login-submit-btn w-full font-medium text-base cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {isSubmitting ? 'Validando credenciales...' : 'Iniciar sesión'}
                </Button>
            </div>
        </Form>
    );
};

export default LoginForm;

'use client';
import { abrirCajaAction } from '@/server/actions/caja/abrir-caja-action';
import { abrirCajaSchema } from '@/types/abrir-caja-schema';
import { addToast, DateInput, NumberInput, Spinner } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { getLocalTimeZone, now } from '@internationalized/date';
import { useAction } from 'next-safe-action/hooks';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';

interface FormAbrirCajaProps {
    theme?: 'dark' | 'light';
}

const FormAbrirCaja = ({ theme = 'dark' }: FormAbrirCajaProps) => {
    const isLight = theme === 'light';
    const router = useRouter();

    const form = useForm<z.infer<typeof abrirCajaSchema>>({
        resolver: zodResolver(abrirCajaSchema),
        defaultValues: {
            fecha: '',
            montoInicial: 0,
        },
    });

    const { execute, status } = useAction(abrirCajaAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Caja abierta',
                        description: data.msg,
                        color: 'success',
                    });
                    router.refresh();
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg,
                        color: 'danger',
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error al abrir caja',
                description: 'No se pudo aperturar la caja. Intente nuevamente.',
                color: 'danger',
            });
        },
    });

    const onSubmit = (data: z.infer<typeof abrirCajaSchema>) => {
        execute(data);
    };

    const isExecuting = status === 'executing';

    return (
        <div className={isLight ? 'light-form' : undefined}>
            {isExecuting && !isLight && (
                <div className="flex items-center justify-center mb-4">
                    <Spinner />
                </div>
            )}
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 flex flex-col">
                <div>
                    <Controller
                        control={form.control}
                        name="fecha"
                        render={() => (
                            <DateInput
                                name="fecha"
                                defaultValue={now(getLocalTimeZone())}
                                label="Fecha de apertura"
                                labelPlacement="outside"
                                variant="bordered"
                                isReadOnly
                                classNames={
                                    isLight
                                        ? {
                                              input: 'font-medium text-zinc-900 text-sm',
                                              inputWrapper:
                                                  'bg-zinc-50 hover:bg-zinc-50 border border-zinc-300 rounded-md h-10 shadow-none',
                                              label: 'text-sm font-medium text-zinc-800',
                                          }
                                        : {
                                              input: 'font-medium',
                                              inputWrapper: 'bg-white hover:bg-white',
                                              label: 'text-white',
                                          }
                                }
                            />
                        )}
                    />
                </div>

                <div>
                    <Controller
                        control={form.control}
                        name="montoInicial"
                        render={({ field: { value, onChange }, fieldState: { error } }) => (
                            <>
                                <NumberInput
                                    name="montoInicial"
                                    hideStepper
                                    formatOptions={{
                                        style: 'currency',
                                        currency: 'PEN',
                                    }}
                                    variant={isLight ? 'bordered' : 'flat'}
                                    classNames={
                                        isLight
                                            ? {
                                                  input: 'text-zinc-950 text-sm tabular-nums placeholder:text-zinc-500',
                                                  inputWrapper:
                                                      'bg-white border border-zinc-300 hover:border-zinc-400 group-data-[focus=true]:border-zinc-900 rounded-md h-10 shadow-none',
                                                  label: '!text-zinc-800 text-sm font-medium',
                                              }
                                            : {
                                                  input: 'text-white',
                                                  label: '!text-white',
                                              }
                                    }
                                    label="Monto de apertura"
                                    isWheelDisabled
                                    labelPlacement="outside"
                                    placeholder="Ej. 100.00"
                                    onChange={(val) => onChange(Number(val))}
                                    value={value}
                                />
                                {error && (
                                    <p className={isLight ? 'mt-1.5 text-xs text-rose-700' : 'text-red-500 text-xs mt-1'}>
                                        {error.message}
                                    </p>
                                )}
                            </>
                        )}
                    />
                </div>

                <div>
                    <button
                        type="submit"
                        disabled={isExecuting}
                        className={
                            isLight
                                ? 'inline-flex w-full h-9 items-center justify-center gap-2 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer'
                                : 'flex w-full justify-center rounded-md bg-lime-600 px-3 py-1.5 text-sm/6 font-semibold text-zinc-950 shadow-xs hover:bg-lime-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 dark:bg-lime-500 dark:shadow-none dark:hover:bg-lime-400 dark:focus-visible:outline-lime-500 cursor-pointer'
                        }
                    >
                        {isExecuting && isLight && (
                            <span
                                aria-hidden="true"
                                className="size-3.5 rounded-full border-2 border-zinc-400 border-t-white animate-spin"
                            />
                        )}
                        <span>{isExecuting ? 'Aperturando...' : 'Aperturar caja'}</span>
                    </button>
                </div>
            </form>
        </div>
    );
};

export default FormAbrirCaja;

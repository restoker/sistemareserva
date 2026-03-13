'use client';
import { abrirCajaAction } from '@/server/actions/caja/abrir-caja-action';
import { abrirCajaSchema } from '@/types/abrir-caja-schema';
import { addToast, DateInput, DatePicker, NumberInput, Spinner } from '@heroui/react'
import { zodResolver } from '@hookform/resolvers/zod';
import { getLocalTimeZone, now } from '@internationalized/date'
import { useAction } from 'next-safe-action/hooks';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';


const FormAbrirCaja = () => {
    const form = useForm<z.infer<typeof abrirCajaSchema>>({
        resolver: zodResolver(abrirCajaSchema),
        defaultValues: {
            fecha: '',
            montoInicial: 0,
        }
    });

    const { execute, status } = useAction(abrirCajaAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {

                    addToast({
                        title: 'Caja abierta',
                        description: data.msg,
                        color: 'success',
                    })

                } else {
                    addToast({
                        title: 'Fail',
                        description: data.msg,
                        color: 'danger',
                    })
                }
            }
        },
        onError: (error) => {
            addToast({
                title: 'Error al abrir caja',
                description: 'Error al abrir caja',
                color: 'danger',
            })
        }
    })

    const onSubmit = (data: z.infer<typeof abrirCajaSchema>) => {
        // console.log(data);
        execute(data);
    }

    return (
        <>
            {
                status === 'executing' && (
                    <div className="flex items-center justify-center">
                        <Spinner />
                    </div>
                )
            }
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 flex flex-col">
                <div className="mt-2">
                    <Controller
                        control={form.control}
                        name='fecha'
                        render={({ field: { value, onChange }, fieldState: { error } }) => {
                            return (
                                <DateInput
                                    name='fecha'
                                    defaultValue={now(getLocalTimeZone())}
                                    label={"Fecha apertura"}
                                    labelPlacement="outside"
                                    variant='bordered'
                                    isReadOnly
                                    classNames={{
                                        input: 'font-medium',
                                        inputWrapper: 'bg-white hover:bg-white',
                                        label: 'text-white'
                                    }}
                                />
                            )
                        }}
                    />
                </div>

                <div className="mt-2">
                    <Controller
                        control={form.control}
                        name='montoInicial'
                        render={({ field: { value, onChange }, fieldState: { error } }) => {
                            return (
                                <>
                                    <NumberInput
                                        name='montoInicial'
                                        hideStepper
                                        formatOptions={{
                                            style: "currency",
                                            currency: "PEN",
                                        }}
                                        classNames={{
                                            input: 'text-white',
                                            label: '!text-white'
                                        }}
                                        label='Monto de apertura'
                                        isWheelDisabled
                                        labelPlacement='outside'
                                        placeholder="P.e: 25"
                                        onChange={value => onChange(Number(value))}
                                        value={value}
                                    />
                                    {error && <p className="text-red-500 text-xs">{error.message}</p>}
                                </>
                            )
                        }}
                    />
                </div>

                <div className="flex items-center justify-between">

                </div>

                <div>
                    <button
                        type="submit"
                        className="flex w-full justify-center rounded-md bg-lime-600 px-3 py-1.5 text-sm/6 font-semibold text-zinc-950 shadow-xs hover:bg-lime-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 dark:bg-lime-500 dark:shadow-none dark:hover:bg-lime-400 dark:focus-visible:outline-lime-500"
                    >
                        Aperturar caja
                    </button>
                </div>
            </form>
        </>
    )
}

export default FormAbrirCaja
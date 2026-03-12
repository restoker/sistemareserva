'use client';
import { abrirCajaSchema } from '@/types/abrir-caja-schema';
import { DateInput, DatePicker, NumberInput } from '@heroui/react'
import { zodResolver } from '@hookform/resolvers/zod';
import { getLocalTimeZone, now } from '@internationalized/date'
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';


const FormAbrirCaja = () => {
    const form = useForm<z.infer<typeof abrirCajaSchema>>({
        resolver: zodResolver(abrirCajaSchema),
        defaultValues: {
            fecha: '',
            montoInicial: 0,
        }
    })
    return (
        <>
            <form className="space-y-6 flex flex-col">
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
                                />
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
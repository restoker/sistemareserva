'use client';

import { filterIngresosFechaSchema } from '@/types/filter-ingresos-fecha-schema';
import { addToast, Button, DatePicker } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { getLocalTimeZone, now, parseAbsoluteToLocal } from '@internationalized/date';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';

const FilterForDate = () => {
    const form = useForm<z.infer<typeof filterIngresosFechaSchema>>({
        resolver: zodResolver(filterIngresosFechaSchema),
        defaultValues: {
            fechaInicial: now('America/Lima').add({ days: -1 }),
            fechaFinal: now('America/Lima').add({ days: 1 }),
        },
    });
    const onSubmit = (data: z.infer<typeof filterIngresosFechaSchema>) => {
        console.log(data);
    }
    return (
        <div className=''>
            <form action="" onSubmit={form.handleSubmit(onSubmit)}>
                <div className='flex gap-4 items-center w-full justify-center'>
                    <div>
                        <Controller
                            control={form.control}
                            name='fechaInicial'
                            render={({ field: { value, onChange }, fieldState: { error } }) => {
                                return (
                                    <DatePicker
                                        value={value}
                                        onChange={(date) => {
                                            if (!date) return;
                                            const fechaFinal = form.watch('fechaFinal');
                                            if (fechaFinal && date.compare(fechaFinal) > 0) {
                                                addToast({
                                                    title: 'Fecha no valida',
                                                    description: 'La fecha inicial no puede ser posterior a la fecha final',
                                                    color: 'danger',
                                                    shouldShowTimeoutProgress: true,
                                                    classNames: {
                                                        description: 'font-bold',
                                                        title: 'font-bold uppercase'
                                                    }
                                                });
                                                return;
                                            }
                                            onChange(date);
                                        }}
                                        name='fechaInicial'
                                        className='dark'
                                        labelPlacement='outside'
                                        classNames={{
                                            inputWrapper: '!bg-white',
                                            label: 'text-white',
                                        }}
                                        label="Fecha Inicial"
                                        visibleMonths={1}
                                        granularity='day'
                                        isInvalid={!!error}
                                        errorMessage={error?.message}
                                    />
                                )
                            }}
                        />
                    </div>
                    <div>
                        <Controller
                            control={form.control}
                            name='fechaFinal'
                            render={({ field: { value, onChange }, fieldState: { error } }) => {
                                return (
                                    <DatePicker
                                        value={value}
                                        onChange={(date) => {
                                            if (!date) return;
                                            const fechaInicial = form.watch('fechaInicial');
                                            if (fechaInicial && date.compare(fechaInicial) < 0) {
                                                addToast({
                                                    title: 'Fecha no valida',
                                                    description: 'La fecha final no puede ser anterior a la fecha inicial',
                                                    color: 'danger',
                                                    variant: 'solid',
                                                    shouldShowTimeoutProgress: true,
                                                    classNames: {
                                                        description: 'text-white font-bold',
                                                        title: 'text-white font-bold uppercase'
                                                    }
                                                });
                                                return;
                                            }
                                            onChange(date);
                                        }}
                                        name='fechaFinal'
                                        className='dark'
                                        labelPlacement='outside'
                                        label="Fecha Final"
                                        classNames={{
                                            inputWrapper: '!bg-white',
                                            label: 'text-white',
                                        }}
                                        visibleMonths={1}
                                        granularity='day'
                                        errorMessage={error?.message}
                                        isInvalid={!!error}
                                    />
                                )
                            }}
                        />

                    </div>

                    <Button type='submit' className='bg-lime-400 hover:bg-lime-500 text-black self-end'>Buscar</Button>
                </div>
            </form>
        </div>
    )
}

export default FilterForDate
'use client';

import { getReporteFechaAction } from '@/server/actions/inventario/get-reporte-fecha-action';
import { comprasPorFechaSchema } from '@/types/compras-por-fecha-schema';
import { addToast, Button, DatePicker } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { now } from '@internationalized/date';
import React, { useState } from 'react'
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import TablaReportes from './TablaReportes';

export interface Reporte {
    estado: "pagado" | "pendiente" | null;
    id: string;
    userId: string;
    createdAt: Date | null;
    monto: number;
    cajaId: string;
    numeroComprobante: string;
    isACredito: boolean | null;
    numeroDiasCredito: number | null;
    fechaComprobante: Date | null;
    proveedor: string & {
        nombre: string;
        direccion: string | null;
        telefono: string | null;
    };
    tipoComprobantePago: {
        nombre: string;
    };
    usuario: {
        id: string;
        name: string;
    };
}[]

const FilterForDate = () => {
    const [comprasByDate, setComprasByDate] = useState<Reporte[] | null>(null);
    const form = useForm<z.infer<typeof comprasPorFechaSchema>>({
        resolver: zodResolver(comprasPorFechaSchema),
        defaultValues: {
            fechaInicial: now('America/Lima').add({ days: -1 }),
            fechaFinal: now('America/Lima'),
        },
    });

    const onSubmit = async (data: z.infer<typeof comprasPorFechaSchema>) => {
        const { fechaInicial, fechaFinal } = data;
        const fechaInicialNormalized = fechaInicial.toDate();
        const fechaFinalNormalized = fechaFinal.toDate();
        const response = await getReporteFechaAction({ fechaInicial: fechaInicialNormalized, fechaFinal: fechaFinalNormalized });
        if (response.ok) {
            setComprasByDate(response.data as Reporte[]);
        } else {
            setComprasByDate([]);
        }
    }

    return (
        <div className=''>
            <form onSubmit={form.handleSubmit(onSubmit)}>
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
            <div className='py-10'>
                {comprasByDate === null
                    ?
                    <div className='py-5 text-center text-zinc-950 h-full bg-lime-400 flex items-center justify-center mt-10 font-semibold'>Inicie una busqueda seleccionando un rango de fechas</div>
                    :
                    comprasByDate !== null && comprasByDate!.length > 0 ? (
                        <TablaReportes
                            comprasByDate={comprasByDate}
                        />
                    ) : (
                        <div className='py-5 text-center text-white font-bold'>
                            No hay ingresos registrados en el rango de fechas seleccionado
                        </div>
                    )
                }
            </div>
        </div>
    )
}

export default FilterForDate
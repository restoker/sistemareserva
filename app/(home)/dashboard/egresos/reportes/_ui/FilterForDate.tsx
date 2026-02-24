'use client';

import { filterIngresosFechaSchema } from '@/types/filter-ingresos-fecha-schema';
import { addToast, Button, DatePicker } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { now } from '@internationalized/date';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
// import { getIngresosByRangeDateAction } from '@/server/actions/ingreso/get-ingresos-by-range-date-action';
import TablaEgresos from './TablaEgresos';
import { filterEgresosFechaSchema } from '@/types/filter-egresos-fecha-schema';
import { getEgresosByRangeDateAction } from '@/server/actions/egresos/get-egreso-by-range-date-action';
// import { Ingresos } from '@/interfaces';

// export interface IngresosResponse {
//     estado: "activo" | "anulado" | null;
//     id: string;
//     descripcion: string;
//     createdAt: Date | null;
//     tipoPagoId: string;
//     createdByUserId: string | null;
//     monto: number;
//     createdByUser: {
//         name: string;
//     }
// }

export interface EgresosResponse {
    id: string;
    motivo: string;
    tipoDocumento: string | null;
    serie: string | null;
    numero: string | null;
    fecha: Date | null;
    descripcion: string;
    monto: number;
    estado: 'activo' | 'anulado' | null;
    createdAt: Date | null;
    createdByUserId: string | null;
    createdByUser: {
        name: string;
    }
}

// interface Response {
//     ok: boolean;
//     msg: string;
//     data: IngresosResponse[];
// }

const FilterForDate = () => {
    const [egresosbyDate, setEgresosbyDate] = useState<EgresosResponse[] | null>(null);
    const form = useForm<z.infer<typeof filterEgresosFechaSchema>>({
        resolver: zodResolver(filterEgresosFechaSchema),
        defaultValues: {
            fechaInicial: now('America/Lima').add({ days: -1 }),
            fechaFinal: now('America/Lima').add({ days: 1 }),
        },
    });

    const onSubmit = async (data: z.infer<typeof filterEgresosFechaSchema>) => {
        const { fechaInicial, fechaFinal } = data;
        const fechaInicialNormalized = fechaInicial.toDate();
        const fechaFinalNormalized = fechaFinal.toDate();
        const response = await getEgresosByRangeDateAction({ fechaInicial: fechaInicialNormalized, fechaFinal: fechaFinalNormalized });
        if (response.ok) {
            setEgresosbyDate(response.data as EgresosResponse[]);
        } else {
            setEgresosbyDate([]);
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

                    <Button type='submit' className='bg-amber-400 hover:bg-amber-500 text-black self-end'>Buscar</Button>
                </div>
            </form>
            <div className='py-10'>
                {egresosbyDate === null
                    ?
                    <div className='py-5 text-center text-zinc-950 h-full bg-amber-400 flex items-center justify-center mt-10 font-semibold'>Inicie una busqueda seleccionando un rango de fechas</div>
                    :
                    egresosbyDate !== null && egresosbyDate!.length > 0 ? (
                        <TablaEgresos
                            egresosData={egresosbyDate}
                        />
                    ) : (
                        <div className='py-5 text-center text-white font-bold'>
                            No hay egresos registrados en el rango de fechas seleccionado
                        </div>
                    )
                }
            </div>
        </div>
    )
}

export default FilterForDate
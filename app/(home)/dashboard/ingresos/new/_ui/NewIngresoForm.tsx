'use client';

import { TipoPago } from '@/interfaces';
import { crearIngresoAction } from '@/server/actions/ingreso/crear-ingreso-action';
import { crearIngresoSchema } from '@/types/crear-ingreso-schema';
import { ChevronDownIcon, PhotoIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { addToast, Textarea } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { useRouter } from 'next/navigation';

const NewIngresoForm = ({ tiposPago }: { tiposPago: TipoPago[] }) => {
    const router = useRouter();
    const form = useForm<z.infer<typeof crearIngresoSchema>>({
        resolver: zodResolver(crearIngresoSchema),
        defaultValues: {
            id: undefined,
            monto: 0,
            tipoPagoId: '',
        }
    });
    const { execute, status } = useAction(crearIngresoAction, {
        onSuccess: ({ data }) => {
            if (data.ok) {
                addToast({
                    title: 'Exito',
                    description: data.msg,
                    color: 'success'
                })
                router.push('/dashboard/ingresos');
            }
            if (!data.ok) {
                addToast({
                    title: 'Error',
                    description: data.msg,
                    color: 'danger'
                })
            }
        },
        onError: () => {
            addToast({
                title: 'Error',
                description: 'Hubo un error al crear el ingreso',
                color: 'danger'
            })
        }
    })

    const onSubmit = (data: z.infer<typeof crearIngresoSchema>) => {
        // console.log(data);
        execute(data);
    };

    // console.log(form.formState.errors);

    return (
        <div>
            {status === 'executing' && (
                <div className="flex items-center justify-center h-screen">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-lime-400"></div>
                </div>
            )}
            <form className='max-w-4xl mx-auto' onSubmit={form.handleSubmit(onSubmit)}>
                <div className="space-y-4">
                    <div className="border-b border-gray-900/10 pb-12 dark:border-white/10">
                        <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">

                            <Controller
                                control={form.control}
                                name='descripcion'
                                render={({ field: { value, onChange } }) => {
                                    return (
                                        <div className="sm:col-span-4">
                                            <div className="mt-2">
                                                <Textarea
                                                    value={value ?? ''}
                                                    onValueChange={onChange}
                                                    label="Description"
                                                    labelPlacement="outside"
                                                    placeholder="Enter your description"
                                                    variant="bordered"
                                                    classNames={{
                                                        clearButton: 'text-red-400',
                                                        input: 'text-white',
                                                        label: '!text-white text-normal'
                                                    }}
                                                    isClearable
                                                />
                                            </div>
                                            {form.formState.errors.descripcion && (
                                                <p className="mt-2 text-sm text-red-600">{form.formState.errors.descripcion.message}</p>
                                            )}
                                        </div>
                                    )
                                }}
                            />

                            <Controller
                                control={form.control}
                                name='monto'
                                render={({ field: { value, onChange } }) => {
                                    return (
                                        <div className="sm:col-span-4">
                                            <label htmlFor="monto" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                                Monto
                                            </label>
                                            <div className="mt-2">
                                                <input
                                                    value={value}
                                                    onChange={(e) => onChange(Number(e.target.value))}
                                                    id="monto"
                                                    name="monto"
                                                    type="number"
                                                    step="0.01"
                                                    autoComplete="family-name"
                                                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                                />
                                            </div>
                                            {form.formState.errors.monto && (
                                                <p className="mt-2 text-sm text-red-600">{form.formState.errors.monto.message}</p>
                                            )}
                                        </div>
                                    )
                                }}
                            />


                            <Controller
                                control={form.control}
                                name='tipoPagoId'
                                render={({ field: { value, onChange } }) => {
                                    return (
                                        <div className="sm:col-span-4">
                                            <label htmlFor="tipoPagoId" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                                Tipo de Pago
                                            </label>
                                            <div className="mt-2 grid grid-cols-1">
                                                <select
                                                    value={value}
                                                    onChange={onChange}
                                                    id="tipoPagoId"
                                                    name="tipoPagoId"
                                                    autoComplete="country-name"
                                                    className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-white py-1.5 pr-8 pl-3 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:*:bg-gray-800 dark:focus:outline-lime-500"
                                                >
                                                    <option value="">Seleccione un tipo de pago</option>
                                                    {tiposPago.map((tipoPago) => (
                                                        <option key={tipoPago.id} value={tipoPago.id}>
                                                            {tipoPago.nombre}
                                                        </option>
                                                    ))}
                                                </select>
                                                <ChevronDownIcon
                                                    aria-hidden="true"
                                                    className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-500 sm:size-4 dark:text-gray-400"
                                                />
                                            </div>
                                            {form.formState.errors.tipoPagoId && (
                                                <p className="mt-2 text-sm text-red-600">{form.formState.errors.tipoPagoId.message}</p>
                                            )}
                                        </div>
                                    )
                                }}
                            />

                        </div>
                    </div>

                </div>

                <div className="mt-6 flex items-center justify-end gap-x-6">
                    <button type="button" className="text-sm/6 font-semibold text-gray-900 dark:text-red-400 border border-red-400 px-3 py-2 rounded-lg">
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="rounded-md bg-lime-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-lime-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 dark:bg-lime-500 dark:shadow-none dark:focus-visible:outline-lime-500"
                    >
                        Crear Ingreso
                    </button>
                </div>
            </form>
        </div>
    )
}

export default NewIngresoForm
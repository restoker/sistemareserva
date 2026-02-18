'use client';

import { crearEgresoAction } from '@/server/actions/egresos/crear-egreso-action';
import { crearEgresoSchema } from '@/types/crear-egreso-schema';
import { ChevronDownIcon } from '@heroicons/react/24/outline';
import { addToast, DatePicker, Textarea } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';

const tipoComprovante = {
    ticket: "Ticket",
    boleta: "Boleta",
    factura: "Factura",
    "recivo-honorario": "Recivo por honorario"
};

const motivo = {
    compras: "Compras",
    servicios: "Servicios",
    remuneracion: "Remuneración",
    administrativo: "Administrativo",
    "caja-fuerte": "Caja fuerte"
};

const NewEgresoForm = () => {
    const form = useForm<z.infer<typeof crearEgresoSchema>>({
        resolver: zodResolver(crearEgresoSchema),
        defaultValues: {
            id: undefined,
            motivo: undefined,
            tipo: '',
            serie: '',
            numero: '',
            fecha: undefined,
            monto: 0,
            descripcion: '',
            estado: "activo",
            fechaBoleta: undefined,
        }
    });
    const { execute, status } = useAction(crearEgresoAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: "Exito 😎",
                        description: data.msg,
                        color: "success",
                    })
                }
                if (!data.ok) {
                    addToast({
                        title: "Error 😭",
                        description: data.msg,
                        color: "danger",
                    })
                }
            }
        },
        onError: () => {
            addToast({
                title: "Error 😭",
                description: "Hubo un error al crear el egreso",
                color: "danger",
            })
        }
    })

    const onSubmit = (data: z.infer<typeof crearEgresoSchema>) => {
        if (data.fechaBoleta) {
            data.fecha = data.fechaBoleta.toDate();
        }
        execute(data);
    };

    return (
        <div className='max-w-3xl mx-auto'>
            {
                status === 'executing'
                    // ||
                    // loading
                    ?
                    (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-500"></div>
                        </div>
                    )
                    :
                    null
            }
            <h1 className='text-2xl font-bold mb-4 text-lime-400 py-4'>Nuevo Egreso</h1>
            <form className='w-full' onSubmit={form.handleSubmit(onSubmit)}>
                <div className="space-y-12">

                    <div className="border-b border-gray-900/10 pb-12 dark:border-white/10">

                        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">

                            <Controller
                                control={form.control}
                                name='motivo'
                                render={({ field: { value, onChange } }) => {
                                    return (
                                        <div className="sm:col-span-4">
                                            <label htmlFor="motivo" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                                Motivo
                                            </label>
                                            <div className="mt-2 grid grid-cols-1">
                                                <select
                                                    value={value}
                                                    onChange={onChange}
                                                    id="motivo"
                                                    name="motivo"
                                                    autoComplete="country-name"
                                                    className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-white py-1.5 pr-8 pl-3 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:*:bg-gray-800 dark:focus:outline-lime-500"
                                                >
                                                    <option value='' className='text-gray-600'>Seleccione un motivo</option>
                                                    {Object.entries(motivo).map(([key, value]) => (
                                                        <option key={key} value={key}>
                                                            {value}
                                                        </option>
                                                    ))}
                                                </select>
                                                <ChevronDownIcon
                                                    aria-hidden="true"
                                                    className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-500 sm:size-4 dark:text-gray-400"
                                                />
                                            </div>
                                            <p className="text-red-500">{form.formState.errors.motivo?.message}</p>
                                        </div>
                                    )
                                }}
                            />

                            <Controller
                                control={form.control}
                                name='tipo'
                                render={({ field: { value, onChange } }) => {
                                    return (
                                        <div className="sm:col-span-4">
                                            <label htmlFor="tipo" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                                Tipo comprobante
                                            </label>
                                            <div className="mt-2 grid grid-cols-1">
                                                <select
                                                    value={value}
                                                    onChange={onChange}
                                                    id="tipo"
                                                    name="tipo"
                                                    autoComplete="country-name"
                                                    className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-white py-1.5 pr-8 pl-3 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:*:bg-gray-800 dark:focus:outline-lime-500"
                                                >
                                                    <option value={''}>Seleccione un tipo de comprobante</option>
                                                    {Object.entries(tipoComprovante).map(([key, value]) => (
                                                        <option key={key} value={value}>
                                                            {value}
                                                        </option>
                                                    ))}
                                                </select>
                                                <ChevronDownIcon
                                                    aria-hidden="true"
                                                    className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-500 sm:size-4 dark:text-gray-400"
                                                />
                                            </div>
                                        </div>
                                    )
                                }}
                            />

                            <Controller
                                control={form.control}
                                name='serie'
                                render={({ field: { value, onChange } }) => {
                                    return (
                                        <div className="sm:col-span-4">
                                            <label htmlFor="serie" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                                Serie
                                            </label>
                                            <div className="mt-2">
                                                <input
                                                    value={value}
                                                    onChange={(e) => {
                                                        if (form.watch('tipo') === undefined || form.watch('tipo') === '') {
                                                            return;
                                                        }
                                                        onChange(e.target.value);
                                                    }}
                                                    id="serie"
                                                    name="serie"
                                                    type="text"
                                                    autoComplete="given-name"
                                                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                                />
                                            </div>
                                        </div>
                                    )
                                }}
                            />

                            <Controller
                                control={form.control}
                                name='numero'
                                render={({ field: { value, onChange } }) => {
                                    return (
                                        <div className="sm:col-span-4">
                                            <label htmlFor="numero" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                                Número
                                            </label>
                                            <div className="mt-2">
                                                <input
                                                    value={value}
                                                    onChange={(e) => {
                                                        if (form.watch('tipo') === undefined || form.watch('tipo') === '') {
                                                            return;
                                                        }
                                                        onChange(e.target.value);
                                                    }}
                                                    id="numero"
                                                    name="numero"
                                                    type="text"
                                                    autoComplete="family-name"
                                                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                                />
                                            </div>
                                        </div>
                                    )
                                }}
                            />

                            <div className="sm:col-span-4">
                                <div className="flex w-full flex-wrap md:flex-nowrap gap-4">
                                    <Controller
                                        control={form.control}
                                        name='fechaBoleta'
                                        render={({ field: { value, onChange } }) => {
                                            return (
                                                <DatePicker
                                                    // isRequired
                                                    value={value ?? null}
                                                    onChange={(value) => {
                                                        if (form.watch('tipo') === undefined || form.watch('tipo') === '') {
                                                            return;
                                                        }
                                                        onChange(value);
                                                    }}
                                                    variant='bordered'
                                                    name='fechaBoleta'
                                                    className="max-w-full"
                                                    label="Ingrese la fecha de la boleta"
                                                    labelPlacement='outside'
                                                    classNames={{
                                                        inputWrapper: "bg-white",
                                                        label: "text-gray-100",
                                                    }}
                                                />
                                            )
                                        }}
                                    />
                                </div>
                            </div>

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
                                                    required
                                                    placeholder='Ingrese el monto en soles'
                                                    autoComplete="email"
                                                    step={0.01}
                                                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                                />
                                            </div>
                                        </div>
                                    )
                                }}
                            />

                            <Controller
                                control={form.control}
                                name='descripcion'
                                render={({ field: { value, onChange } }) => {
                                    return (
                                        <div className="sm:col-span-4">
                                            <Textarea
                                                label="Description"
                                                labelPlacement="outside"
                                                placeholder="Describa su gasto"
                                                variant="bordered"
                                                required
                                                isClearable
                                                classNames={{
                                                    label: "!text-gray-50",
                                                    input: "text-gray-50",
                                                    clearButton: "text-red-50",
                                                }}
                                                value={value}
                                                onValueChange={onChange}
                                            />
                                        </div>
                                    )
                                }}
                            />

                        </div>
                    </div>


                </div>

                <div className="mt-6 flex items-center justify-end gap-x-6">
                    <button type="button" className="text-sm/6 font-semibold text-gray-50 dark:text-red-400 border-red-400 border cursor-pointer px-3 py-2 rounded-lg">
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="rounded-md bg-lime-600 px-3 py-2 text-sm font-semibold text-black shadow-xs hover:bg-lime-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 dark:bg-lime-400 dark:shadow-none dark:focus-visible:outline-lime-500 cursor-pointer "
                    >
                        Crear Egreso
                    </button>
                </div>
            </form>
        </div>
    )
}

export default NewEgresoForm
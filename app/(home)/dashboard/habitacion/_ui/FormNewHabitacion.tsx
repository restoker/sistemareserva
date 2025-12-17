'use client';

import { addToast, CheckboxGroup, Input, NumberInput, Select, SelectItem } from '@heroui/react'
import { useEffect, useState } from 'react';
import { CustomCheckbox } from './CustomCheckbox';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import z from 'zod';
import { crearHabitacionSchema } from '@/types/crear-habitacion-schema';
import { useAction } from 'next-safe-action/hooks';
import { createHabitacionAction } from '@/server/actions/create-habitacion-action';
import Loader from './Loader';
import { useRouter, useSearchParams } from 'next/navigation';
import { getHabitacionAction } from '@/server/actions/get-habitacion-actiom';

export interface CategoriaHabitacion {
    id: string;
    nombre: string;
    imagen: string | null;
}

export interface AmenitiesHabitacion {
    id: string;
    nombre: string;
    imagen: string | null;
}

const FormNewHabitacion = ({ nivel, categorias, amenities }: { nivel: number, categorias: CategoriaHabitacion[], amenities: AmenitiesHabitacion[] }) => {
    const searchParams = useSearchParams();
    const router = useRouter();
    const editMode = searchParams.get('id');

    const [loading, setLoading] = useState(false);
    const [groupSelected, setGroupSelected] = useState<string[]>([]);
    const niveles = Array.from({ length: nivel }, (_, i) => ({ key: i + 1, label: `Nivel ${i + 1}` }));

    const { execute, status } = useAction(createHabitacionAction, {
        onSuccess: ({ data }) => {
            setLoading(false);
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Habitación creada',
                        description: 'La habitación se ha creado correctamente',
                        color: 'success',
                        timeout: 2000,
                        shouldShowTimeoutProgress: true,
                        variant: 'bordered',
                    });
                    router.push('/dashboard/habitacion');
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg,
                        color: 'danger',
                        timeout: 2000,
                        shouldShowTimeoutProgress: true,
                        variant: 'bordered',
                    });
                }
            }
        },
        onError: (error) => {
            addToast({
                title: 'Error',
                description: 'Error al crear la habitación',
                color: 'danger',
                timeout: 2000,
                shouldShowTimeoutProgress: true,
                variant: 'bordered',
            });
        },
    });
    // generate a arrar of numbers from 1 to 99999
    const { handleSubmit, control, formState: { errors }, setValue } = useForm<z.infer<typeof crearHabitacionSchema>>({
        mode: 'onChange',
        resolver: zodResolver(crearHabitacionSchema),
        defaultValues: {
            numero: 0,
            nivel: '',
            categoria: '',
            precio: 0,
            amenities: [],
            descripcion: '',
        }
    });


    const checkHabitacion = async () => {
        if (editMode) {
            setLoading(true);
            const { ok, data: habitacion, msg } = await getHabitacionAction(editMode);
            // console.log(habitacion);
            setLoading(false);
            if (!ok) {
                addToast({
                    title: 'Error',
                    description: msg,
                    timeout: 2000,
                    shouldShowTimeoutProgress: true,
                    variant: 'bordered',
                    color: 'danger',
                });
                router.push('/dashboard/habitacion');
                return;
            }
            if (habitacion) {
                setValue('numero', habitacion.numero);
                setValue('nivel', String(habitacion.nivel));
                setValue('categoria', habitacion.idTipo);
                setValue('descripcion', habitacion.descripcion ?? '');
                setValue('precio', habitacion.precio);
                setValue('amenities', habitacion.amenities);
                setValue('capacidad', habitacion.capacidad);
                setValue('id', editMode);
                // setGroupSelected(habitacion.amenities);
            }
        }
    }

    useEffect(() => {
        if (!editMode) return;
        if (editMode) {
            checkHabitacion();
        }
    }, [editMode]);

    const onSubmit = (data: z.infer<typeof crearHabitacionSchema>) => {
        // console.log(data);
        setLoading(true);
        execute(data);
    };


    return (
        <>
            {loading && <Loader />}
            <form className="space-y-6 p-6" onSubmit={handleSubmit(onSubmit)}>
                <div>
                    <Controller
                        name='numero'
                        control={control}
                        render={({ field: { value, onChange } }) => (
                            <>
                                <label htmlFor="numero" className="block text-sm/6 font-medium text-gray-100">
                                    Numero de habitación
                                </label>
                                <div className="mt-2">
                                    <NumberInput
                                        value={value}
                                        onChange={(value) => onChange(Number(value))}
                                        required
                                        isClearable
                                        label="numero habitación"
                                        name="numero"
                                        className="max-w-md"
                                        placeholder="No. habitación"
                                        min={1}
                                        maxValue={99999}
                                        errorMessage={errors.numero?.message}
                                        classNames={{
                                            input: 'bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 placeholder:text-gray-500 sm:text-sm/6',
                                            clearButton: 'text-red-400 hover:text-red-400',
                                            label: '!text-gray-400',
                                        }}
                                    />
                                    <p className="mt-4 ml-1 text-red-500">{errors.numero?.message}</p>
                                </div>
                            </>
                        )}
                    />
                </div>

                <div>
                    <Controller
                        name='nivel'
                        control={control}
                        render={({ field }) => (
                            <>
                                <label htmlFor="nivel" className="block text-sm/6 font-medium text-gray-100">
                                    Nivel habitación
                                </label>
                                <div className="mt-2">
                                    <Select
                                        {...field}
                                        name='nivel'
                                        required
                                        label="nivel"
                                        className="max-w-md"
                                        items={niveles}
                                        placeholder="Selecciona un nivel"
                                        errorMessage={errors.nivel?.message}
                                        classNames={{
                                            selectorIcon: 'text-gray-300',
                                        }}
                                        selectedKeys={field.value ? [field.value] : []}
                                        onSelectionChange={field.onChange}
                                    >
                                        {(nivel) => <SelectItem key={nivel.key}>{nivel.label}</SelectItem>}
                                    </Select>
                                    <p className="mt-4 ml-1 text-red-500">{errors.nivel?.message}</p>
                                </div>
                            </>
                        )}
                    />
                </div>
                <div>
                    <Controller
                        name='categoria'
                        control={control}
                        render={({ field }) => (
                            <>
                                <label htmlFor="categoria" className="block text-sm/6 font-medium text-gray-100">
                                    Categoria habitación
                                </label>
                                <div className="mt-2">
                                    <Select
                                        {...field}
                                        name="categoria"
                                        label="Categoria"
                                        required
                                        className="max-w-md"
                                        items={categorias}
                                        placeholder="Selecciona una categoria"
                                        errorMessage={errors.categoria?.message}
                                        classNames={{
                                            selectorIcon: 'text-gray-300',
                                        }}
                                        selectedKeys={field.value ? [field.value] : []}
                                    >
                                        {(categoria) => <SelectItem key={categoria.id}>
                                            {categoria.nombre}
                                        </SelectItem>}
                                    </Select>
                                    <p className="mt-4 ml-1 text-red-500">{errors.categoria?.message}</p>
                                </div>
                            </>
                        )}
                    />
                </div>


                <div>
                    <Controller
                        name='precio'
                        control={control}
                        render={({ field: { value, onChange } }) => (
                            <>
                                <div className="flex items-center justify-between">
                                    <label htmlFor="precio" className="block text-sm/6 font-medium text-gray-100">
                                        Precio
                                    </label>
                                </div>
                                <div className="mt-2">
                                    <NumberInput
                                        value={value}
                                        onChange={(value) => onChange(Number(value))}
                                        aria-label='precio'
                                        required
                                        isClearable
                                        name='precio'
                                        className="max-w-md"
                                        placeholder="Precio"
                                        min={1}
                                        max={99999999}
                                        errorMessage={errors.precio?.message}
                                        classNames={{
                                            input: 'bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 placeholder:text-gray-500 sm:text-sm/6',
                                            clearButton: 'text-red-400 hover:text-red-400',
                                            label: '!text-gray-400',
                                        }}
                                    />
                                    <p className="mt-4 ml-1 text-red-500">{errors.precio?.message}</p>
                                </div>
                            </>
                        )}
                    />
                </div>

                <div>
                    <Controller
                        name='descripcion'
                        control={control}
                        render={({ field }) => (
                            <>

                                <div className="mt-10">
                                    <Input
                                        {...field}
                                        isInvalid={!!errors.descripcion}
                                        required
                                        label="Descripcion"
                                        name="descripcion"
                                        errorMessage={errors.descripcion?.message}
                                        labelPlacement='outside'
                                        classNames={{
                                            input: 'bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 placeholder:text-gray-500 sm:text-sm/6',
                                            clearButton: 'text-red-400 hover:text-red-400',
                                            label: '!text-gray-100',
                                        }}
                                    />
                                </div>
                            </>
                        )}
                    />
                </div>

                <div>
                    <Controller
                        name='amenities'
                        control={control}
                        render={({ field: { value, onChange } }) => (
                            <>
                                <div className="flex flex-col gap-1 w-full">
                                    <CheckboxGroup
                                        // value={value}
                                        className="gap-1"
                                        label="Select amenities"
                                        orientation="horizontal"
                                        value={value}
                                        onChange={(value) => {
                                            setGroupSelected(value)
                                            onChange(value)
                                        }}
                                        errorMessage={errors.amenities?.message}
                                    >
                                        {/* <CustomCheckbox value="wifi">Wifi</CustomCheckbox>
                            <CustomCheckbox value="tv">TV</CustomCheckbox>
                            <CustomCheckbox value="kitchen">Kitchen</CustomCheckbox>
                            <CustomCheckbox value="parking">Parking</CustomCheckbox>
                            <CustomCheckbox value="pool">Pool</CustomCheckbox>
                            <CustomCheckbox value="gym">Gym</CustomCheckbox> */}
                                        {amenities.map((amenity) => (
                                            <CustomCheckbox key={amenity.nombre} value={amenity.id}>
                                                {amenity.nombre}
                                            </CustomCheckbox>
                                        ))}
                                    </CheckboxGroup>
                                    <p className="mt-4 ml-1 text-red-500">{errors.amenities?.message}</p>
                                </div>
                            </>
                        )}
                    />
                </div>

                <div>
                    <button
                        type="submit"
                        className="flex w-full justify-center rounded-md bg-lime-500 px-3 py-1.5 text-sm/6 font-semibold text-white hover:bg-lime-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-500 cursor-pointer"
                    >
                        {editMode ? 'Actualizar habitacion' : 'Crear habitacion'}
                    </button>
                </div>
            </form>
        </>
    )
}

export default FormNewHabitacion
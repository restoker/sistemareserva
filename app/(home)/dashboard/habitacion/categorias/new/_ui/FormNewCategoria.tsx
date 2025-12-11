'use client';

import { crearTipoHabitacionAction } from '@/server/actions/crear-tipo-habitacion-action';
import { getTipoHabitacionAction } from '@/server/actions/get-tipo-habitacion-action';
import { crearTipoHabitacionSchema } from '@/types/crear-tipo-habitacion-schema';
import { PhotoIcon } from '@heroicons/react/24/solid';
import { addToast } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import clsx from 'clsx';
import { useAction } from 'next-safe-action/hooks';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';

const FormNewCategoria = () => {
    const searchParams = useSearchParams();
    const router = useRouter();
    // const [chargetProduct, setChargetProduct] = useState(false);
    const [loadingCategoria, setLoadingCategoria] = useState(false);
    const [image, setImage] = useState<string | null>(null);

    const editMode = searchParams.get('id');

    const { register, handleSubmit, control, formState: { errors }, reset, setValue } = useForm<z.infer<typeof crearTipoHabitacionSchema>>({
        resolver: zodResolver(crearTipoHabitacionSchema),
        defaultValues: {
            nombre: '',
            imagen: undefined,
        }
    });

    const checkProduct = async () => {
        if (editMode) {
            setLoadingCategoria(true);
            const { ok, data: tipoHabitacion, msg } = await getTipoHabitacionAction(editMode);
            setLoadingCategoria(false);
            if (!ok) {
                addToast({
                    title: 'Error',
                    description: msg,
                    timeout: 2000,
                    shouldShowTimeoutProgress: true,
                    variant: 'bordered',
                    color: 'danger',
                });
                router.push('/dashboard/habitacion/categorias');
                return;
            }
            if (tipoHabitacion) {
                setValue('nombre', tipoHabitacion.nombre);
                // setValue('imagen', tipoHabitacion.imagen);
                setValue('id', editMode);
            }
        }
    }

    useEffect(() => {
        if (!editMode) return;
        if (editMode) {
            checkProduct();
        }
    }, [editMode]);

    const { execute, status } = useAction(crearTipoHabitacionAction, {

        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Success',
                        description: data.msg,
                        timeout: 2000,
                        shouldShowTimeoutProgress: true,
                        variant: 'bordered',
                        color: 'success',
                    });
                    setImage(null);
                    reset();

                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg,
                        timeout: 2000,
                        shouldShowTimeoutProgress: true,
                        variant: 'bordered',
                        color: 'danger',
                    })
                }
            }
        },
        onError: ({ error }) => {
            addToast({
                title: 'Error',
                description: error.serverError,
                timeout: 2000,
                shouldShowTimeoutProgress: true,
                variant: 'bordered',
                color: 'danger',
            })
        },
    })

    const onSubmit = (data: z.infer<typeof crearTipoHabitacionSchema>) => {
        // console.log(data);
        execute(data);
    }

    if (loadingCategoria) {
        return (
            <div className="flex items-center justify-center min-h-dvh w-full bg-white/20 backdrop-blur-2xl">
                {/* make a loader */}
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-lime-500" />
            </div>
        )
    }

    return (
        <form className='mx-auto' onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-12">
                <div className="border-b border-white/10 pb-12">
                    <h2 className="text-base/7 font-semibold text-white">{editMode ? 'Editar categoria' : 'Crear categoria'}</h2>
                    <p className="mt-1 text-sm/6 text-gray-400">
                        {editMode ? 'Editar una categoria, una vez editada la categoria los cambios se mostraran en la lista de categorias.' : 'Para iniciar debe crear una categoria, una vez creada la categoria se podra crear las habitaciones.'}
                    </p>

                    <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
                        <div className="sm:col-span-4">
                            <label htmlFor="nombre" className="block text-sm/6 font-medium text-white">
                                nombre
                            </label>
                            <div className="mt-2">
                                <div className="flex items-center rounded-md bg-white/5 pl-3 outline-1 -outline-offset-1 outline-white/10 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-lime-500">
                                    {/* <div className="shrink-0 text-base text-gray-400 select-none sm:text-sm/6">workcation.com/</div> */}
                                    <Controller
                                        name='nombre'
                                        control={control}
                                        render={({ field }) => (
                                            <input
                                                {...field}
                                                id="nombre"
                                                name="nombre"
                                                type="text"
                                                placeholder="janesmith"
                                                className="block min-w-0 grow bg-transparent py-1.5 pr-3 pl-1 text-base text-white placeholder:text-gray-500 focus:outline-none sm:text-sm/6"
                                            />
                                        )}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="col-span-full">
                            <label htmlFor="cover-photo" className="block text-sm/6 font-medium text-white">
                                {editMode ? 'Elige una nueva imagen' : 'Subir imagen'}
                            </label>
                            <div className="mt-2 flex justify-center rounded-lg border border-dashed border-white/25 px-6 py-10">
                                <div className="text-center">
                                    <PhotoIcon aria-hidden="true" className="mx-auto size-12 text-gray-600" />
                                    <div className="mt-4 flex text-sm/6 text-gray-400">
                                        <label
                                            htmlFor="file-upload"
                                            className="relative cursor-pointer rounded-md bg-transparent font-semibold text-lime-400 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-lime-500 hover:text-lime-300"
                                        >
                                            <span>Subir una imagen</span>
                                            <input
                                                {...register('imagen')}
                                                id="file-upload"
                                                name="imagen"
                                                type="file"
                                                className="sr-only"
                                                accept='image/png, image/jpeg, image/gif, image/webp, image/jpg'
                                                onChange={(e) => {
                                                    const file = e.target.files?.[0];
                                                    if (file) {
                                                        const reader = new FileReader();
                                                        reader.onload = (e) => {
                                                            const result = e.target?.result;
                                                            if (result) {
                                                                setImage(result.toString());
                                                            }
                                                        };
                                                        reader.readAsDataURL(file);
                                                    }
                                                }}
                                            />
                                        </label>
                                        <p className="pl-1">o arrastre y soltar</p>
                                    </div>
                                    <p className="text-xs/5 text-gray-400">PNG, JPG, GIF menor a 2MB</p>
                                </div>
                            </div>
                            {errors.imagen && <p className='text-sm/6 text-red-500'>{errors.imagen.message}</p>}
                            <div className='py-10'>
                                <p className='text-sm/6 font-semibold text-white'>Imagen cargada: </p>
                                {image && <img
                                    id="cover-photo"
                                    className="mx-auto size-40 rounded-md"
                                    src={image}
                                    alt=""
                                />}
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            <div className="mt-6 flex items-center justify-end gap-x-6">
                <button onClick={() => router.back()} type="button" className="text-sm/6 font-semibold text-white">
                    Cancel
                </button>
                <button
                    disabled={status === 'executing'}
                    type="submit"
                    className={clsx('rounded-md bg-lime-500 px-3 py-2 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-500', {
                        'cursor-not-allowed opacity-50': status === 'executing',
                    })}
                >
                    {editMode ? 'Editar' : 'Crear'}
                </button>
            </div>
        </form>
    )
}

export default FormNewCategoria
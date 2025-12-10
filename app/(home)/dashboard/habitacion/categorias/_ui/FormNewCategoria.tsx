'use client';

import { crearTipoHabitacionSchema } from '@/types/crear-tipo-habitacion-schema';
import { PhotoIcon } from '@heroicons/react/24/solid';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import z from 'zod';

const FormNewCategoria = () => {
    const [image, setImage] = useState<string | null>(null);

    const { register, handleSubmit } = useForm<z.infer<typeof crearTipoHabitacionSchema>>();

    const onSubmit = (data: z.infer<typeof crearTipoHabitacionSchema>) => {
        console.log(data);
    }

    return (
        <form className='mx-auto' onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-12">
                <div className="border-b border-white/10 pb-12">
                    <h2 className="text-base/7 font-semibold text-white">Crear categoria</h2>
                    <p className="mt-1 text-sm/6 text-gray-400">
                        Para iniciar debe crear una categoria, una vez creada la categoria se podra crear las habitaciones.
                    </p>

                    <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
                        <div className="sm:col-span-4">
                            <label htmlFor="username" className="block text-sm/6 font-medium text-white">
                                nombre
                            </label>
                            <div className="mt-2">
                                <div className="flex items-center rounded-md bg-white/5 pl-3 outline-1 -outline-offset-1 outline-white/10 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-lime-500">
                                    {/* <div className="shrink-0 text-base text-gray-400 select-none sm:text-sm/6">workcation.com/</div> */}
                                    <input
                                        id="username"
                                        name="username"
                                        type="text"
                                        placeholder="janesmith"
                                        className="block min-w-0 grow bg-transparent py-1.5 pr-3 pl-1 text-base text-white placeholder:text-gray-500 focus:outline-none sm:text-sm/6"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="col-span-full">
                            <label htmlFor="cover-photo" className="block text-sm/6 font-medium text-white">
                                Elija una imagen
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
                                                id="file-upload"
                                                name="file-upload"
                                                type="file"
                                                className="sr-only"
                                                accept='image/png, image/jpeg, image/gif, image/webp'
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
                <button type="button" className="text-sm/6 font-semibold text-white">
                    Cancel
                </button>
                <button
                    type="submit"
                    className="rounded-md bg-lime-500 px-3 py-2 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-500"
                >
                    Crear
                </button>
            </div>
        </form>
    )
}

export default FormNewCategoria
'use client';

import { PhotoIcon, UserCircleIcon } from '@heroicons/react/24/solid';
import { ChevronDownIcon } from '@heroicons/react/16/solid';
import { EyeIcon } from '@heroicons/react/20/solid';
import { useState, useRef } from 'react';
import { EyeSlashIcon } from '@heroicons/react/24/outline';
import { useForm } from 'react-hook-form';
import z from 'zod';
import { crearEmpresaSchema } from '@/types/crear-empresa-schema';
import { zodResolver } from '@hookform/resolvers/zod';

const FormNewEmpresa = () => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [revealPassword, setRevealPassword] = useState(false);
    const [revealPasswordCertificadoDigital, setRevealPasswordCertificadoDigital] = useState(false);
    const [image, setImage] = useState<string | null>(null);

    const form = useForm<z.input<typeof crearEmpresaSchema>>({
        resolver: zodResolver(crearEmpresaSchema),
        defaultValues: {
            nombre: '',
            ruc: '',
            razonSocial: '',
            direccion: '',
            telefono: '',
            igv: 0,
            ciudad: '',
            usuarioSol: '',
            claveSol: '',
            passwordCertificadoDigital: '',
            produccion: false,
            color: '',
            rubro: '',
            logo: '',
            email: '',
            isActive: true,
        }
    });

    const onSubmit = (data: any) => {
        console.log(data);
    };

    return (
        <>
            {/* {status === 'executing' || loadingCategoria ? (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                </div>
            ) : null} */}
            <form className='max-w-4xl mx-auto' onSubmit={form.handleSubmit(onSubmit)}>
                <div className="space-y-12">
                    <div className="border-gray-900/10 dark:border-white/10">
                        <h2 className="text-lg/7 font-semibold text-gray-900 dark:text-white py-2">Datos de la empresa</h2>
                        <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-400">
                            Agrega la información de tu empresa.
                        </p>
                        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-6">
                            <div className="col-span-full">
                                <label htmlFor="photo" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                    Logo
                                </label>
                                <div className="mt-2 flex items-center gap-x-3">
                                    {/* <UserCircleIcon aria-hidden="true" className="size-12 text-gray-300 dark:text-gray-500" /> */}
                                    <div>
                                        {image ? <img
                                            id="cover-photo"
                                            className="mx-auto size-12 rounded-md"
                                            src={image}
                                            alt=""
                                        /> : <UserCircleIcon
                                            aria-hidden="true"
                                            className="mx-auto size-12 text-gray-200 dark:text-gray-600"
                                        />}
                                    </div>
                                    <button
                                        type="button"
                                        className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-xs inset-ring inset-ring-gray-300 hover:bg-gray-50 dark:bg-white/10 dark:text-white dark:shadow-none dark:inset-ring-white/5 dark:hover:bg-white/20"
                                        onClick={() => inputRef.current?.click()}
                                    >
                                        Cambiar
                                    </button>
                                </div>
                            </div>

                            <div className="col-span-full hidden">
                                <label htmlFor="cover-photo" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                    Cover photo
                                </label>
                                <div className="mt-2 flex justify-center rounded-lg border border-dashed border-gray-900/25 px-6 py-10 dark:border-white/25">
                                    <div className="text-center">
                                        {image ? <img
                                            id="cover-photo"
                                            className="mx-auto size-12 rounded-md"
                                            src={image}
                                            alt=""
                                        /> : <PhotoIcon
                                            aria-hidden="true"
                                            className="mx-auto size-12 text-gray-300 dark:text-gray-600"
                                        />}

                                        <div className="mt-4 flex text-sm/6 text-gray-600 dark:text-gray-400">
                                            <label
                                                htmlFor="file-upload"
                                                className="relative cursor-pointer rounded-md bg-transparent font-semibold text-lime-600 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-lime-600 hover:text-lime-500 dark:text-lime-400 dark:focus-within:outline-lime-500 dark:hover:text-lime-300"
                                            >
                                                <span>Upload a file</span>
                                                <input
                                                    ref={inputRef} id="file-upload"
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
                                            <p className="pl-1">or drag and drop</p>
                                        </div>
                                        <p className="text-xs/5 text-gray-600 dark:text-gray-400">PNG, JPG, GIF up to 10MB</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="border-b border-gray-900/10 pb-12 dark:border-white/10">
                        {/* <h2 className="text-base/7 font-semibold text-gray-900 dark:text-white">Informacion Personal</h2> */}
                        {/* <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-400">
                            Use a permanent address where you can receive mail.
                        </p> */}

                        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
                            <div className="sm:col-span-4">
                                <label htmlFor="first-name" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                    Nombre
                                </label>
                                <div className="mt-2">
                                    <input
                                        id="nombre"
                                        name="nombre"
                                        type="text"
                                        autoComplete="given-name"
                                        className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                    />
                                </div>
                            </div>

                            {/* <div className="sm:col-span-3">
                                <label htmlFor="last-name" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                    Last name
                                </label>
                                <div className="mt-2">
                                    <input
                                        id="last-name"
                                        name="last-name"
                                        type="text"
                                        autoComplete="family-name"
                                        className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                    />
                                </div>
                            </div> */}

                            <div className="sm:col-span-4">
                                <label htmlFor="razonSocial" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                    Razon Social
                                </label>
                                <div className="mt-2">
                                    <input
                                        id="razonSocial"
                                        name="razonSocial"
                                        type="text"
                                        className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-4">
                                <label htmlFor="email" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                    Email
                                </label>
                                <div className="mt-2">
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-4">
                                <label htmlFor="email" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                    Teléfono
                                </label>
                                <div className="mt-2">
                                    <input
                                        id="telefono"
                                        name="telefono"
                                        type="text"
                                        autoComplete="tel"
                                        className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-4">
                                <label htmlFor="ruc" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                    RUC
                                </label>
                                <div className="mt-2">
                                    <input
                                        id="ruc"
                                        name="ruc"
                                        type="text"
                                        autoComplete="tel"
                                        className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-4">
                                <label htmlFor="direccion" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                    Dirección
                                </label>
                                <div className="mt-2">
                                    <input
                                        id="direccion"
                                        name="direccion"
                                        type="text"
                                        autoComplete="street-address"
                                        className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                    />
                                </div>
                            </div>

                            {/* <div className="sm:col-span-4">
                                <label htmlFor="country" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                    Llevar a producción
                                </label>
                                <div className="mt-2 grid grid-cols-1">
                                    <select
                                        id="country"
                                        name="country"
                                        autoComplete="country-name"
                                        className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-white py-1.5 pr-8 pl-3 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:*:bg-gray-800 dark:focus:outline-lime-500"
                                    >
                                        <option>Producción</option>
                                        <option>Desarrollo</option>
                                    </select>
                                    <ChevronDownIcon
                                        aria-hidden="true"
                                        className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-500 sm:size-4 dark:text-gray-400"
                                    />
                                </div>
                            </div> */}

                            <div className="sm:col-span-2 sm:col-start-1">
                                <label htmlFor="ciudad" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                    Ciudad
                                </label>
                                <div className="mt-2">
                                    <input
                                        id="ciudad"
                                        name="ciudad"
                                        type="text"
                                        autoComplete="address-level2"
                                        className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-2 sm:col-start-1">
                                <label htmlFor="impuesto" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                    Inpuesto
                                </label>
                                <div className="mt-2 flex gap-2 items-center">
                                    <span className="text-sm/6 text-gray-200 dark:text-gray-100">%</span>

                                    <input
                                        id="impuesto"
                                        name="impuesto"
                                        type="number"
                                        step={0.1}
                                        min={0}
                                        autoComplete="address-level2"
                                        className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="border-b border-gray-900/10 pb-12 dark:border-white/10">
                        <h2 className="text-lg/7 font-semibold text-gray-900 dark:text-white">Facturación <span className="text-red-400">(Opcional)</span> </h2>
                        <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-300">
                            Ingrese los datos de facturación. <span className="text-red-400"> (Si no tiene datos de facturación, puede dejar los campos en blanco)</span>
                        </p>

                        <div className="mt-10 space-y-10">
                            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
                                <div className="sm:col-span-4">
                                    <label htmlFor="razonSocial" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                        Usuario SOL
                                    </label>
                                    <div className="mt-2">
                                        <input
                                            id="razonSocial"
                                            name="razonSocial"
                                            type="text"
                                            className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                        />
                                    </div>
                                </div>

                                <div className="sm:col-span-4">
                                    <label htmlFor="razonSocial" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                        Clave SOL
                                    </label>
                                    <div className="mt-2 relative z-10">
                                        <input
                                            id="razonSocial"
                                            name="razonSocial"
                                            type={revealPassword ? "text" : "password"}
                                            className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500 relative"
                                        />
                                        {revealPassword
                                            ?
                                            <EyeSlashIcon
                                                className="absolute right-3 top-1/2 -translate-y-1/2 size-6 text-white cursor-pointer z-10"
                                                onClick={() => setRevealPassword((state) => !state)}
                                            />
                                            :
                                            <EyeIcon
                                                className="absolute right-3 top-1/2 -translate-y-1/2 size-6 text-white cursor-pointer z-10"
                                                onClick={() => setRevealPassword((state) => !state)}

                                            />
                                        }
                                    </div>
                                </div>

                                <div className="sm:col-span-4">
                                    <label htmlFor="passwordCertificadoDigital" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                        Password certificado digital
                                    </label>
                                    <div className="mt-2 relative z-10">
                                        <input
                                            id="passwordCertificadoDigital"
                                            name="passwordCertificadoDigital"
                                            type={revealPasswordCertificadoDigital ? "text" : "password"}
                                            className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500 relative"
                                        />
                                        {revealPasswordCertificadoDigital
                                            ?
                                            <EyeSlashIcon
                                                className="absolute right-3 top-1/2 -translate-y-1/2 size-6 text-white cursor-pointer z-10"
                                                onClick={() => setRevealPasswordCertificadoDigital((state) => !state)}
                                            />
                                            :
                                            <EyeIcon
                                                className="absolute right-3 top-1/2 -translate-y-1/2 size-6 text-white cursor-pointer z-10"
                                                onClick={() => setRevealPasswordCertificadoDigital((state) => !state)}

                                            />
                                        }
                                    </div>
                                </div>

                                <div className="sm:col-span-4">
                                    <label htmlFor="produccion" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                        Llevar a producción
                                    </label>
                                    <div className="mt-2 grid grid-cols-1">
                                        <select
                                            id="produccion"
                                            name="produccion"
                                            autoComplete="produccion-name"
                                            className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-white py-1.5 pr-8 pl-3 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:*:bg-gray-800 dark:focus:outline-lime-500"
                                        >
                                            <option>Desarrollo</option>
                                            <option>Producción</option>
                                        </select>
                                        <ChevronDownIcon
                                            aria-hidden="true"
                                            className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-500 sm:size-4 dark:text-gray-400"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-6 flex items-center justify-end gap-x-6">
                    <button type="button" className="text-sm font-semibold text-gray-900 dark:text-white dark:bg-red-500 px-3 py-2 rounded-md">
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        className="rounded-md bg-lime-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-lime-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 dark:bg-lime-500 dark:shadow-none dark:focus-visible:outline-lime-500"
                    >
                        Crear empresa
                    </button>
                </div>
            </form>
        </>
    )
}

export default FormNewEmpresa
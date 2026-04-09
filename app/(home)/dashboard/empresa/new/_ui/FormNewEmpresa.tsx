'use client';

import { PhotoIcon, UserCircleIcon } from '@heroicons/react/24/solid';
import { ChevronDownIcon } from '@heroicons/react/16/solid';
import { EyeIcon } from '@heroicons/react/20/solid';
import { useState, useRef, useEffect } from 'react';
import { EyeSlashIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { crearEmpresaSchema } from '@/types/crear-empresa-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { addToast } from '@heroui/react';
import { getRucBusiness } from '@/server/actions/get-info-reservante';
import clsx from 'clsx';
import { useAction } from 'next-safe-action/hooks';
import { crearEmpresaAction } from '@/server/actions/empresa/crear-empresa-action';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { getEmpresaAction } from '@/server/actions/empresa/get-empresa-action';
const acceptedImageTypes = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/jpg', 'image/svg+xml'];

const FormNewEmpresa = () => {
    // const inputRef = useRef<HTMLInputElement>(null);
    const [revealPassword, setRevealPassword] = useState(false);
    const [revealPasswordCertificadoDigital, setRevealPasswordCertificadoDigital] = useState(false);
    const [image, setImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const searchId = useSearchParams();
    const editMode = searchId.get('id');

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
            produccion: 'desarrollo',
            color: '',
            rubro: '',
            logo: undefined,
            email: '',
            isActive: true,
        }
    });

    const { execute, status } = useAction(crearEmpresaAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Exito',
                        description: data.msg,
                        color: 'success',
                    })
                    form.reset();
                    setImage(null);
                    router.push('/dashboard/empresa');
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg,
                        color: 'danger',
                    })
                }

            }
        },
        onError: ({ error }) => {
            // console.log(error);
            addToast({
                title: 'Error',
                description: 'Error al crear la empresa',
                color: 'danger',
            })
        }
    });
    // const handleSearchRuc = (ruc: string) => {
    //     console.log(ruc);
    // };

    const checkEmpresa = async () => {
        if (editMode) {
            setLoading(true);
            const { ok, data: empresa, msg } = await getEmpresaAction(editMode);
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
                router.push('/dashboard/empresa');
                return;
            }
            if (empresa) {
                form.setValue('nombre', empresa.nombre);
                form.setValue('ciudad', empresa.ciudad);
                form.setValue('ruc', empresa.ruc);
                // form.setValue('descripcion', product.descripcion ?? '');
                form.setValue('razonSocial', empresa.razonSocial);
                form.setValue('direccion', empresa.direccion);
                form.setValue('telefono', empresa.telefono);
                form.setValue('igv', empresa.igv);
                form.setValue('usuarioSol', empresa.usuarioSol || '');
                form.setValue('claveSol', empresa.claveSol || '');
                form.setValue('produccion', empresa.produccion ? 'desarrollo' : 'producción');
                form.setValue('passwordCertificadoDigital', empresa.passwordCertificadoDigital || '');
                form.setValue('email', empresa.email);
                if (empresa.logo) {
                    setImage(empresa.logo);
                }
                // form.setValue('rubro', empresa.rubro || '');
                // form.setValue('color', empresa.color || '');
                form.setValue('id', editMode);
                // form.setValue('logo', empresa.logo);
                // setGroupSelected(habitacion.amenities);
            }
        }
    }

    useEffect(() => {
        if (!editMode) return;
        if (editMode) {
            checkEmpresa();
        }
    }, [editMode])

    const handleSearchRuc = async (numero: string) => {
        setLoading(true);
        const response = await getRucBusiness(numero);
        if (!response) {
            setLoading(false);
            return;
        };
        setLoading(false);
        // if (response.ok && response.isDNI) {
        //     setValue('nombreCompleto', `${response.data.nombres} ${response.data.apellidos}`);
        // }
        if (response.ok) {
            form.setValue('ruc', response.data?.ruc || '');
            form.setValue('razonSocial', response.data?.name || '');
            form.setValue('direccion', response.data?.address || '');
        } else {
            addToast({
                title: 'Error',
                description: 'No se pudo obtener la información del RUC, intente de nuevo',
                color: 'danger',
            });
        }
    };

    const onSubmit = (data: z.input<typeof crearEmpresaSchema>) => {
        // if (image) {
        //     // console.log(image.includes('image/svg+xml'));
        //     for (const type of acceptedImageTypes) {
        //         if (image.includes(type)) {
        //             const blob = new Blob([image], { type });
        //             const file = new File([blob], `${crypto.randomUUID()}.${type.split('/')[1]}`, { type });
        //             data.logo = file;
        //         }
        //     }
        // }
        // console.log(data);
        execute(data);
    };

    return (
        <>
            {
                status === 'executing'
                    ||
                    loading
                    ?
                    (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-500"></div>
                        </div>
                    )
                    :
                    null
            }
            <form className='max-w-4xl mx-auto' onSubmit={form.handleSubmit(onSubmit)}>
                <div className="space-y-12">
                    <div className="border-gray-900/10 dark:border-white/10">
                        <h2 className="text-lg/7 font-semibold text-gray-900 dark:text-white py-2">Datos de la empresa</h2>
                        <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-400">
                            Agrega o modifica la información de tu empresa.
                        </p>
                        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-6">
                            <div className="col-span-full">
                                <label htmlFor="logo" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                    Logo
                                </label>
                                <div className="mt-2 flex justify-center rounded-lg border border-dashed border-gray-900/25 px-6 py-10 dark:border-white/25">
                                    <div className="text-center">
                                        {image ? <img
                                            id="logo"
                                            className="mx-auto size-28 rounded-md"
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
                                                    {...form.register('logo')}
                                                    // ref={inputRef}
                                                    id="file-upload"
                                                    name="logo"
                                                    type="file"
                                                    className="sr-only"
                                                    accept='image/png, image/jpeg, image/gif, image/webp, image/jpg, image/svg+xml'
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
                                                            // form.setValue('logo', file);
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

                            <Controller
                                control={form.control}
                                name='nombre'
                                render={({ field: { value, onChange } }) => {
                                    return (
                                        <div className="sm:col-span-4">
                                            <label htmlFor="nombre" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                                Nombre
                                            </label>
                                            <div className="mt-2">
                                                <input
                                                    value={value}
                                                    onChange={onChange}
                                                    id="nombre"
                                                    name="nombre"
                                                    type="text"
                                                    autoComplete="given-name"
                                                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                                />
                                            </div>
                                            {form.formState.errors.nombre && <p className="text-red-500">{form.formState.errors.nombre.message}</p>}
                                        </div>
                                    )
                                }}
                            />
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

                            <Controller
                                control={form.control}
                                name='ruc'
                                render={({ field: { value, onChange } }) => {
                                    return (
                                        <div className="sm:col-span-4">
                                            <label htmlFor="ruc" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                                RUC <span className="text-lime-400">(Al buscar el RUC se validara que la empresa exista)</span>
                                            </label>
                                            <div className="mt-2 relative">
                                                <input
                                                    value={value}
                                                    onChange={onChange}
                                                    id="ruc"
                                                    name="ruc"
                                                    type="text"
                                                    autoComplete="tel"
                                                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                                />
                                                <MagnifyingGlassIcon
                                                    onClick={() => {
                                                        if (form.watch('ruc').length !== 11) {
                                                            addToast({
                                                                title: 'Error',
                                                                description: 'El RUC debe tener 11 caracteres',
                                                                color: 'danger',
                                                            });
                                                            return;
                                                        }
                                                        handleSearchRuc(form.watch('ruc'));
                                                    }}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 z-10 size-5 text-gray-300 cursor-pointer hover:text-gray-200"
                                                />
                                            </div>
                                            {form.formState.errors.ruc && <p className="text-red-500">{form.formState.errors.ruc.message}</p>}
                                        </div>
                                    )
                                }}

                            />

                            <Controller
                                control={form.control}
                                name='razonSocial'
                                render={({ field: { value, onChange } }) => {
                                    return (
                                        <div className="sm:col-span-4">
                                            <label htmlFor="razonSocial" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                                Razon Social
                                            </label>
                                            <div className="mt-2">
                                                <input
                                                    value={value}
                                                    onChange={onChange}
                                                    id="razonSocial"
                                                    name="razonSocial"
                                                    type="text"
                                                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                                />
                                            </div>
                                            {form.formState.errors.razonSocial && <p className="text-red-500">{form.formState.errors.razonSocial.message}</p>}
                                        </div>
                                    )
                                }}
                            />

                            <Controller
                                control={form.control}
                                name='email'
                                render={({ field: { value, onChange } }) => {
                                    return (
                                        <div className="sm:col-span-4">
                                            <label htmlFor="email" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                                Email
                                            </label>
                                            <div className="mt-2">
                                                <input
                                                    value={value}
                                                    onChange={onChange}
                                                    id="email"
                                                    name="email"
                                                    type="email"
                                                    autoComplete="email"
                                                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                                />
                                            </div>
                                            {form.formState.errors.email && <p className="text-red-500">{form.formState.errors.email.message}</p>}
                                        </div>
                                    )
                                }}
                            />

                            <Controller
                                control={form.control}
                                name='telefono'
                                render={({ field: { value, onChange } }) => {
                                    return (
                                        <div className="sm:col-span-4">
                                            <label htmlFor="telefono" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                                Teléfono
                                            </label>
                                            <div className="mt-2">
                                                <input
                                                    value={value}
                                                    onChange={onChange}
                                                    id="telefono"
                                                    name="telefono"
                                                    type="text"
                                                    autoComplete="tel"
                                                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                                />
                                            </div>
                                            {form.formState.errors.telefono && <p className="text-red-500">{form.formState.errors.telefono.message}</p>}
                                        </div>
                                    )
                                }}
                            />

                            <Controller
                                control={form.control}
                                name='direccion'
                                render={({ field: { value, onChange } }) => {
                                    return (
                                        <div className="sm:col-span-4">
                                            <label htmlFor="direccion" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                                Dirección
                                            </label>
                                            <div className="mt-2">
                                                <input
                                                    value={value}
                                                    onChange={onChange}
                                                    id="direccion"
                                                    name="direccion"
                                                    type="text"
                                                    autoComplete="street-address"
                                                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                                />
                                            </div>
                                            {form.formState.errors.direccion && <p className="text-red-500">{form.formState.errors.direccion.message}</p>}
                                        </div>
                                    )
                                }}
                            />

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

                            <Controller
                                control={form.control}
                                name='ciudad'
                                render={({ field: { value, onChange } }) => {
                                    return (
                                        <div className="sm:col-span-2 sm:col-start-1">
                                            <label htmlFor="ciudad" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                                Ciudad
                                            </label>
                                            <div className="mt-2">
                                                <input
                                                    value={value}
                                                    onChange={onChange}
                                                    id="ciudad"
                                                    name="ciudad"
                                                    type="text"
                                                    autoComplete="address-level2"
                                                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                                />
                                            </div>
                                            {form.formState.errors.ciudad && <p className="text-red-500">{form.formState.errors.ciudad.message}</p>}
                                        </div>
                                    )
                                }}
                            />

                            <Controller
                                control={form.control}
                                name='igv'
                                render={({ field: { value, onChange } }) => {
                                    return (
                                        <div className="sm:col-span-2 sm:col-start-1">
                                            <label htmlFor="igv" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                                Inpuesto <span className='text-lime-400'>(usar coma(,) para decimales)</span>
                                            </label>
                                            <div className="mt-2 flex gap-2 items-center">
                                                <span className="text-sm/6 text-gray-200 dark:text-gray-100">%</span>
                                                <input
                                                    value={value}
                                                    onChange={(e) => onChange(Number(e.target.value))}
                                                    id="igv"
                                                    name="igv"
                                                    type="number"
                                                    step={"0.1"}
                                                    min={0}
                                                    autoComplete="address-level2"
                                                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                                />
                                            </div>
                                            {form.formState.errors.igv && <p className="text-red-500">{form.formState.errors.igv.message}</p>}
                                        </div>
                                    )
                                }}
                            />
                        </div>
                    </div>

                    <div className="border-b border-gray-900/10 pb-12 dark:border-white/10">
                        <h2 className="text-lg/7 font-semibold text-gray-900 dark:text-white">Facturación <span className="text-red-400">(Opcional)</span> </h2>
                        <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-300">
                            Ingrese los datos de facturación. <span className="text-red-400"> (Si no tiene datos de facturación, puede dejar los campos en blanco)</span>
                        </p>

                        <div className="mt-10 space-y-10">
                            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
                                <Controller
                                    control={form.control}
                                    name='usuarioSol'
                                    render={({ field: { value, onChange } }) => {
                                        return (
                                            <div className="sm:col-span-4">
                                                <label htmlFor="usuarioSol" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                                    Usuario SOL
                                                </label>
                                                <div className="mt-2">
                                                    <input
                                                        value={value}
                                                        onChange={onChange}
                                                        id="usuarioSol"
                                                        name="usuarioSol"
                                                        type="text"
                                                        className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                                    />
                                                </div>
                                                {form.formState.errors.usuarioSol && <p className="text-red-500">{form.formState.errors.usuarioSol.message}</p>}
                                            </div>
                                        )
                                    }}
                                />

                                <Controller
                                    control={form.control}
                                    name='claveSol'
                                    render={({ field: { value, onChange } }) => {
                                        return (
                                            <div className="sm:col-span-4">
                                                <label htmlFor="claveSol" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                                    Clave SOL
                                                </label>
                                                <div className="mt-2 relative z-10">
                                                    <input
                                                        value={value}
                                                        onChange={onChange}
                                                        id="claveSol"
                                                        name="claveSol"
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
                                                {form.formState.errors.claveSol && <p className="text-red-500">{form.formState.errors.claveSol.message}</p>}
                                            </div>
                                        )
                                    }}
                                />

                                <Controller
                                    control={form.control}
                                    name='passwordCertificadoDigital'
                                    render={({ field: { value, onChange } }) => {
                                        return (
                                            <div className="sm:col-span-4">
                                                <label htmlFor="passwordCertificadoDigital" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                                    Password certificado digital
                                                </label>
                                                <div className="mt-2 relative z-10">
                                                    <input
                                                        value={value}
                                                        onChange={onChange}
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
                                                {form.formState.errors.passwordCertificadoDigital && <p className="text-red-500">{form.formState.errors.passwordCertificadoDigital.message}</p>}
                                            </div>
                                        )
                                    }}
                                />

                                <Controller
                                    control={form.control}
                                    name='produccion'
                                    render={({ field: { value, onChange } }) => {
                                        return (
                                            <div className="sm:col-span-4">
                                                <label htmlFor="produccion" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                                                    Llevar a producción
                                                </label>
                                                <div className="mt-2 grid grid-cols-1">
                                                    <select
                                                        value={value}
                                                        onChange={onChange}
                                                        id="produccion"
                                                        name="produccion"
                                                        autoComplete="produccion-name"
                                                        className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-white py-1.5 pr-8 pl-3 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:*:bg-gray-800 dark:focus:outline-lime-500"
                                                    >
                                                        <option value="" disabled>Seleccione una opción</option>
                                                        <option value="desarrollo">Desarrollo</option>
                                                        <option value="produccion">Producción</option>
                                                    </select>
                                                    <ChevronDownIcon
                                                        aria-hidden="true"
                                                        className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-500 sm:size-4 dark:text-gray-400"
                                                    />
                                                </div>
                                                {form.formState.errors.produccion && <p className="text-red-500">{form.formState.errors.produccion.message}</p>}
                                            </div>
                                        )
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div >

                <div className="mt-6 flex items-center justify-end gap-x-6">
                    <button
                        type="button"
                        className="text-sm font-semibold text-gray-900 dark:text-white dark:bg-red-500 px-3 py-2 rounded-md"
                        onClick={() => router.back()}
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        className={clsx(
                            "rounded-md bg-lime-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-lime-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 dark:bg-lime-500 dark:shadow-none dark:focus-visible:outline-lime-500 cursor-pointer",
                            (form.formState.isSubmitting && status === 'executing') ? 'opacity-50 cursor-not-allowed' : ''
                        )}
                    >
                        {editMode ? 'Actualizar empresa' : 'Crear empresa'}
                    </button>
                </div>
            </form >
        </>
    )
}

export default FormNewEmpresa
'use client';

import { Usuario } from '@/interfaces';
import { updateUsersAction } from '@/server/actions/usuario/update-user-action';
import { updateUserSchema } from '@/types/update-user-schema';
import { ChevronLeftIcon } from '@heroicons/react/20/solid'
import { addToast, Button, Input, Select, SelectItem } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { useRouter } from 'next/navigation';
import { SVGProps, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';

export const EyeSlashFilledIcon = (props: SVGProps<SVGSVGElement>) => {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            focusable="false"
            height="1em"
            role="presentation"
            viewBox="0 0 24 24"
            width="1em"
            {...props}
        >
            <path
                d="M21.2714 9.17834C20.9814 8.71834 20.6714 8.28834 20.3514 7.88834C19.9814 7.41834 19.2814 7.37834 18.8614 7.79834L15.8614 10.7983C16.0814 11.4583 16.1214 12.2183 15.9214 13.0083C15.5714 14.4183 14.4314 15.5583 13.0214 15.9083C12.2314 16.1083 11.4714 16.0683 10.8114 15.8483C10.8114 15.8483 9.38141 17.2783 8.35141 18.3083C7.85141 18.8083 8.01141 19.6883 8.68141 19.9483C9.75141 20.3583 10.8614 20.5683 12.0014 20.5683C13.7814 20.5683 15.5114 20.0483 17.0914 19.0783C18.7014 18.0783 20.1514 16.6083 21.3214 14.7383C22.2714 13.2283 22.2214 10.6883 21.2714 9.17834Z"
                fill="currentColor"
            />
            <path
                d="M14.0206 9.98062L9.98062 14.0206C9.47062 13.5006 9.14062 12.7806 9.14062 12.0006C9.14062 10.4306 10.4206 9.14062 12.0006 9.14062C12.7806 9.14062 13.5006 9.47062 14.0206 9.98062Z"
                fill="currentColor"
            />
            <path
                d="M18.25 5.74969L14.86 9.13969C14.13 8.39969 13.12 7.95969 12 7.95969C9.76 7.95969 7.96 9.76969 7.96 11.9997C7.96 13.1197 8.41 14.1297 9.14 14.8597L5.76 18.2497H5.75C4.64 17.3497 3.62 16.1997 2.75 14.8397C1.75 13.2697 1.75 10.7197 2.75 9.14969C3.91 7.32969 5.33 5.89969 6.91 4.91969C8.49 3.95969 10.22 3.42969 12 3.42969C14.23 3.42969 16.39 4.24969 18.25 5.74969Z"
                fill="currentColor"
            />
            <path
                d="M14.8581 11.9981C14.8581 13.5681 13.5781 14.8581 11.9981 14.8581C11.9381 14.8581 11.8881 14.8581 11.8281 14.8381L14.8381 11.8281C14.8581 11.8881 14.8581 11.9381 14.8581 11.9981Z"
                fill="currentColor"
            />
            <path
                d="M21.7689 2.22891C21.4689 1.92891 20.9789 1.92891 20.6789 2.22891L2.22891 20.6889C1.92891 20.9889 1.92891 21.4789 2.22891 21.7789C2.37891 21.9189 2.56891 21.9989 2.76891 21.9989C2.96891 21.9989 3.15891 21.9189 3.30891 21.7689L21.7689 3.30891C22.0789 3.00891 22.0789 2.52891 21.7689 2.22891Z"
                fill="currentColor"
            />
        </svg>
    );
};

export const EyeFilledIcon = (props: SVGProps<SVGSVGElement>) => {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            focusable="false"
            height="1em"
            role="presentation"
            viewBox="0 0 24 24"
            width="1em"
            {...props}
        >
            <path
                d="M21.25 9.14969C18.94 5.51969 15.56 3.42969 12 3.42969C10.22 3.42969 8.49 3.94969 6.91 4.91969C5.33 5.89969 3.91 7.32969 2.75 9.14969C1.75 10.7197 1.75 13.2697 2.75 14.8397C5.06 18.4797 8.44 20.5597 12 20.5597C13.78 20.5597 15.51 20.0397 17.09 19.0697C18.67 18.0897 20.09 16.6597 21.25 14.8397C22.25 13.2797 22.25 10.7197 21.25 9.14969ZM12 16.0397C9.76 16.0397 7.96 14.2297 7.96 11.9997C7.96 9.76969 9.76 7.95969 12 7.95969C14.24 7.95969 16.04 9.76969 16.04 11.9997C16.04 14.2297 14.24 16.0397 12 16.0397Z"
                fill="currentColor"
            />
            <path
                d="M11.9984 9.14062C10.4284 9.14062 9.14844 10.4206 9.14844 12.0006C9.14844 13.5706 10.4284 14.8506 11.9984 14.8506C13.5684 14.8506 14.8584 13.5706 14.8584 12.0006C14.8584 10.4306 13.5684 9.14062 11.9984 9.14062Z"
                fill="currentColor"
            />
        </svg>
    );
};

const roles = [
    { id: "admin", name: "Admin" },
    { id: "superadmin", name: "Superadmin" },
    { id: "recepcionista", name: "Recepcionista" },
    { id: "encargado", name: "Encargado" }
]

const InfoUser = ({ user }: { user: Usuario }) => {
    const [isVisible, setIsVisible] = useState(false);
    const toggleVisibility = () => setIsVisible(!isVisible);
    const router = useRouter();

    const { execute, status } = useAction(updateUsersAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: "Usuario actualizado correctamente",
                        description: data.msg,
                        color: "success",
                    });

                    form.reset();
                    router.push('/dashboard/administracion/usuarios');

                } else {
                    addToast({
                        title: "Error al actualizar el usuario",
                        description: data.msg,
                        color: "danger",
                    });
                }
            }
        },
        onError: ({ error }) => {
            addToast({
                title: "Error al actualizar el usuario",
                description: "Ocurrió un error al actualizar el usuario",
                color: "danger",
            })
        }
    })

    const form = useForm<z.infer<typeof updateUserSchema>>({
        resolver: zodResolver(updateUserSchema),
        defaultValues: {
            id: user.id,
            newPassword: null,
            name: null,
            lastname: null,
            email: null,
            username: null,
            rol: null,
        }
    });

    const onSubmit = (data: z.infer<typeof updateUserSchema>) => {
        // console.log(data);
        const dataTosend = {
            id: data.id,
            email: data.email ?? null,
            name: data.name ?? null,
            lastname: data.lastname ?? null,
            username: data.username || null,
            password: data.newPassword ?? null,
            role: (data.rol) as "admin" | "superadmin" | "recepcionista" | "saler" | "encargado" ?? null,
        }
        // console.log(dataTosend);
        execute(dataTosend);
    }
    // console.log(user);
    // console.log(form.formState.errors);
    return (
        <>
            <div className="flex h-full">
                <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                    <div className="relative z-0 flex flex-1 overflow-hidden">
                        <main className="relative z-0 flex-1 overflow-y-auto focus:outline-none xl:order-last">
                            {/* Breadcrumb */}
                            <nav className="flex items-start px-4 py-3 sm:px-6 lg:px-8 xl:hidden" aria-label="Breadcrumb">
                                <a href="#" className="inline-flex items-center space-x-3 text-sm font-medium text-gray-900">
                                    <ChevronLeftIcon className="-ml-2 h-5 w-5 text-gray-400" aria-hidden="true" />
                                    <span>Directory</span>
                                </a>
                            </nav>

                            <article>
                                <div>
                                    <div>
                                        <img className="h-32 w-full object-cover lg:h-48" src={'https://cdn.cosmos.so/37acdc66-6465-46f6-8432-2e12176f6113?format=jpeg'} alt="" />
                                    </div>
                                    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                                        <div className="-mt-12 sm:-mt-16 sm:flex sm:items-end sm:space-x-5">
                                            <div className="flex">
                                                <img
                                                    className="h-24 w-24 rounded-full ring-4 ring-lime-400 sm:h-32 sm:w-32"
                                                    src={user.image ?? 'https://images.unsplash.com/photo-1772371272174-392cf9cfabae?q=80&w=1480&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'}
                                                    alt=""
                                                />
                                            </div>
                                        </div>
                                        <div className="mt-6 hidden min-w-0 flex-1 sm:block 2xl:hidden">
                                            <h1 className="truncate text-2xl font-bold text-gray-50">{user.name} {user.lastname}</h1>
                                        </div>
                                    </div>
                                </div>

                                {/* Description list */}
                                <div className="mx-auto mt-6 max-w-5xl px-4 sm:px-6 lg:px-8">
                                    <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
                                        {/* {Object.keys(profile.fields).map((field) => ( */}
                                        <div className="sm:col-span-1">
                                            <dt className="text-sm font-medium text-gray-50">Email</dt>
                                            <dd className="mt-1 text-sm text-gray-200">{user.email}</dd>
                                        </div>
                                        <div className="sm:col-span-1">
                                            <dt className="text-sm font-medium text-gray-50">Username</dt>
                                            <dd className="mt-1 text-sm text-gray-200">{user.username}</dd>
                                        </div>
                                        <div className="sm:col-span-1">
                                            <dt className="text-sm font-medium text-gray-50">Rol</dt>
                                            <dd className="mt-1 text-sm text-gray-200">{user.role}</dd>
                                        </div>
                                        {/* ))} */}
                                        <div className="sm:col-span-2 flex flex-col items-center mt-10">
                                            {/* <dt className="text-sm font-bold text-gray-100">About</dt>
                                            <dd
                                                className="mt-1 max-w-prose space-y-5 text-sm text-gray-200"
                                                dangerouslySetInnerHTML={{ __html: profile.about }}
                                            /> */}
                                            <form onSubmit={form.handleSubmit(onSubmit)} className='flex flex-col space-y-5'>
                                                <h1 className='text-lg font-bold text-gray-50'>Acciones</h1>
                                                <div>
                                                    <Controller
                                                        control={form.control}
                                                        name='rol'
                                                        render={({ field: { value, onChange }, fieldState: { error } }) => (
                                                            <Select
                                                                name='rol'
                                                                variant='bordered'
                                                                className="max-w-lg"
                                                                label="Asignar nuevo rol"
                                                                disabledKeys={['superadmin']}
                                                                value={value!}
                                                                onChange={onChange}
                                                                errorMessage={error?.message}
                                                                isInvalid={!!error}
                                                            >
                                                                {roles.map((rol) => (
                                                                    <SelectItem key={rol.id}>{rol.name}</SelectItem>
                                                                ))}
                                                            </Select>
                                                        )}
                                                    />
                                                </div>
                                                <div>
                                                    <Controller
                                                        control={form.control}
                                                        name='newPassword'
                                                        render={({ field: { value, onChange }, fieldState: { error, isDirty } }) => {
                                                            return (
                                                                <Input
                                                                    value={value ?? ''}
                                                                    onChange={onChange}
                                                                    errorMessage={error?.message}
                                                                    isInvalid={!!error}
                                                                    name='newPassword'
                                                                    classNames={{
                                                                        input: 'text-white',
                                                                    }}
                                                                    className="max-w-lg"
                                                                    endContent={
                                                                        <button
                                                                            aria-label="toggle password visibility"
                                                                            className="focus:outline-solid outline-transparent"
                                                                            type="button"
                                                                            onClick={toggleVisibility}
                                                                        >
                                                                            {isVisible ? (
                                                                                <EyeSlashFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                                                                            ) : (
                                                                                <EyeFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                                                                            )}
                                                                        </button>
                                                                    }
                                                                    label="Nuevo password"
                                                                    placeholder="Nuevo password"
                                                                    type={isVisible ? "text" : "password"}
                                                                    variant="bordered"
                                                                />
                                                            )
                                                        }}
                                                    />
                                                </div>
                                                <div>
                                                    <Controller
                                                        control={form.control}
                                                        name="username"
                                                        render={({ field: { value, onChange }, fieldState: { error } }) => {
                                                            return (
                                                                <Input
                                                                    name="username"
                                                                    label="Usuario"
                                                                    placeholder="Ingrese su nuevo nombre de usuario"
                                                                    size={'md'}
                                                                    className="max-w-lg text-white"
                                                                    type="text"
                                                                    variant="bordered"
                                                                    value={value ?? ''}
                                                                    onChange={onChange}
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
                                                        name="name"
                                                        render={({ field: { value, onChange }, fieldState: { error } }) => {
                                                            return (
                                                                <Input
                                                                    name="name"
                                                                    label="nombre"
                                                                    placeholder="Ingrese su nombre"
                                                                    size={'md'}
                                                                    className="max-w-lg w-lg text-white"
                                                                    type="text"
                                                                    variant="bordered"
                                                                    value={value ?? ''}
                                                                    onChange={onChange}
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
                                                        name="lastname"
                                                        render={({ field: { value, onChange }, fieldState: { error } }) => {
                                                            return (
                                                                <Input
                                                                    name="lastname"
                                                                    label="apellidos"
                                                                    placeholder="Ingrese sus apellidos"
                                                                    size={'md'}
                                                                    className="max-w-lg w-lg text-white"
                                                                    type="text"
                                                                    variant="bordered"
                                                                    value={value ?? ''}
                                                                    onChange={onChange}
                                                                    isInvalid={!!error}
                                                                    errorMessage={error?.message}
                                                                />
                                                            )
                                                        }}
                                                    />
                                                </div>
                                                <Button className='max-w-xs mt-4 font-bold' color='success' type="submit" variant="solid">
                                                    Guardar cambios
                                                </Button>

                                            </form>
                                        </div>
                                    </dl>
                                </div>
                                {/* Team member list */}
                                {/* <div className="mx-auto mt-8 max-w-5xl px-4 pb-12 sm:px-6 lg:px-8">
                                    <h2 className="text-sm font-medium text-gray-500">Team members</h2>
                                    <div className="mt-1 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        {team.map((person) => (
                                            <div
                                                key={person.handle}
                                                className="relative flex items-center space-x-3 rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm focus-within:ring-2 focus-within:ring-pink-500 focus-within:ring-offset-2 hover:border-gray-400"
                                            >
                                                <div className="shrink-0">
                                                    <img className="h-10 w-10 rounded-full" src={person.imageUrl} alt="" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <a href="#" className="focus:outline-none">
                                                        <span className="absolute inset-0" aria-hidden="true" />
                                                        <p className="text-sm font-medium text-gray-900">{person.name}</p>
                                                        <p className="truncate text-sm text-gray-500">{person.role}</p>
                                                    </a>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div> */}
                            </article>
                        </main>

                    </div>
                </div>
            </div>
        </>
    )
}

export default InfoUser
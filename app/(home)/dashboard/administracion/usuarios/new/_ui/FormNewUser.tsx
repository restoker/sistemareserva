'use client';

import { crearUsuarioAction } from "@/server/actions/usuario/crear-usuario-action";
import { getUserAction } from "@/server/actions/usuario/get-user-action";
import { createUserSchema } from "@/types/create-user-schema";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import { addToast, Button, Input, Select, SelectItem } from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import clsx from "clsx";
import { useAction } from "next-safe-action/hooks";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import z from "zod";

const roles = [
    { id: "saler", name: "Saler" },
    { id: "admin", name: "Admin" },
    { id: "superadmin", name: "Superadmin" },
    { id: "recepcionista", name: "Recepcionista" },
]

const FormNewUser = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    // const params = useSearchParams();
    // const editMode = params.get('id');

    const form = useForm<z.infer<typeof createUserSchema>>({
        resolver: zodResolver(createUserSchema),
        defaultValues: {
            name: "",
            lastname: "",
            username: "",
            email: "",
            password: "",
            role: undefined,
            imagen: '',
        },
    });

    const { execute, status } = useAction(crearUsuarioAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Exito',
                        description: `${data.msg}`,
                        color: 'success',
                    });
                    setLoading(false);
                    router.push('/dashboard/administracion/usuarios');
                } else {
                    addToast({
                        title: 'Error',
                        description: `${data.msg}`,
                        color: 'danger',
                    })
                }
            }
        },
        onError: (error) => {
            addToast({
                title: 'Error',
                description: 'Error al crear usuario',
                color: 'danger',
            })
        },
        // onSettled: () => {
        //     setLoading(false);
        // }
    });

    // const verificarUsuario = async (id: string) => {
    //     try {
    //         const { ok, msg, usuario } = await getUserAction({ id });
    //         if (!ok) {
    //             addToast({
    //                 title: 'Error',
    //                 description: `${msg}`,
    //                 color: 'danger',
    //             })
    //         }
    //         if (ok) {
    //             if (usuario) {
    //                 form.setValue("email", usuario.email);
    //                 form.setValue("name", usuario.name);
    //                 form.setValue("lastname", usuario.lastname);
    //                 form.setValue("username", usuario.username);
    //                 form.setValue("password", usuario.password);
    //                 form.setValue("role", usuario.role as 'admin' | 'superadmin' | 'recepcionista' | 'saler');
    //                 form.setValue("id", id);
    //             };

    //         }
    //     } catch (e) {
    //         addToast({
    //             title: 'Error',
    //             description: 'Error al verificar usuario, intente más tarde',
    //             color: 'danger',
    //         })
    //     }
    // }

    // useEffect(() => {
    //     if (!editMode) return;
    //     if (editMode) {
    //         verificarUsuario(editMode);
    //     }
    // }, [editMode]);

    const onSubmit = (data: z.infer<typeof createUserSchema>) => {
        // console.log(data);
        setLoading(true);
        execute(data);
    }

    return (
        <div className="relative">
            {
                status === 'executing' || loading
                    ?
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-md h-dvh w-dvw">
                        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-lime-400"></div>
                    </div>
                    :
                    null
            }
            <div className="flex max-w-4xl mx-auto flex-col items-center py-10">
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 py-2 px-3 flex flex-col">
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
                                    value={value}
                                    onChange={onChange}
                                    isInvalid={!!error}
                                    errorMessage={error?.message}
                                />
                            )
                        }}
                    />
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
                                    value={value}
                                    onChange={onChange}
                                    isInvalid={!!error}
                                    errorMessage={error?.message}
                                />
                            )
                        }}
                    />

                    <Controller
                        control={form.control}
                        name="username"
                        render={({ field: { value, onChange }, fieldState: { error } }) => {
                            return (
                                <Input
                                    name="username"
                                    label="username"
                                    placeholder="Ingrese su nombre de usuario"
                                    size={'md'}
                                    className="max-w-lg w-lg text-white"
                                    type="text"
                                    variant="bordered"
                                    value={value}
                                    onChange={onChange}
                                    isInvalid={!!error}
                                    errorMessage={error?.message}
                                />
                            )
                        }}
                    />

                    <Controller
                        control={form.control}
                        name="email"
                        render={({ field: { value, onChange }, fieldState: { error } }) => {
                            return (
                                <Input
                                    name="email"
                                    label="Email"
                                    placeholder="Ingrese su email"
                                    size={'md'}
                                    className="max-w-lg w-lg text-white"
                                    type="email"
                                    variant="bordered"
                                    value={value}
                                    onChange={onChange}
                                    isInvalid={!!error}
                                    errorMessage={error?.message}
                                />
                            )
                        }}
                    />

                    <Controller
                        control={form.control}
                        name="password"
                        render={({ field: { value, onChange }, fieldState: { error } }) => {
                            return (
                                <Input
                                    name="password"
                                    label="Contraseña"
                                    placeholder="Ingrese su contraseña"
                                    size={'md'}
                                    className="max-w-lg w-lg text-white relative"
                                    type={showPassword ? "text" : "password"}
                                    variant="bordered"
                                    value={value}
                                    onChange={onChange}
                                    isInvalid={!!error}
                                    errorMessage={error?.message}
                                    endContent={
                                        <div
                                            className="w-fit rounded-full absolute top-4 right-3 focus:outline-none z-10 cursor-pointer"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setShowPassword(!showPassword);
                                            }}
                                        >
                                            {
                                                showPassword ?
                                                    <EyeSlashIcon className="size-6" /> :
                                                    <EyeIcon className="size-6" />
                                            }
                                        </div>
                                    }
                                />
                            )
                        }}
                    />

                    <Controller
                        name="role"
                        control={form.control}
                        render={({ field: { value, onChange }, fieldState: { error } }) => {
                            return (
                                <Select
                                    name="role"
                                    items={roles}
                                    label="Rol"
                                    placeholder="Seleccione un rol"
                                    variant="bordered"
                                    className='max-w-lg w-lg'
                                    disabledKeys={['superadmin']}
                                    value={value}
                                    onChange={onChange}
                                    isInvalid={!!error}
                                    errorMessage={error?.message}
                                >
                                    {(role) => <SelectItem key={role.id}>{role.name}</SelectItem>}
                                </Select>

                            )
                        }}
                    />

                    <Button
                        isDisabled={status === 'executing' ? true : false}
                        className={clsx('mt-4', status === 'executing' ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer')}
                        type="submit"
                        color="success"
                    >
                        Crear usuario
                    </Button>
                </form>
            </div>
        </div>
    )
}

export default FormNewUser;
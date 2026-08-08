'use client';

import { crearUsuarioAction } from "@/server/actions/usuario/crear-usuario-action";
import { createUserSchema } from "@/types/create-user-schema";
import {
    EyeIcon,
    EyeSlashIcon,
    UserIcon,
    EnvelopeIcon,
    AtSymbolIcon,
    LockClosedIcon,
    ShieldCheckIcon,
    SparklesIcon,
    ArrowLeftIcon,
    CheckCircleIcon
} from "@heroicons/react/24/outline";
import { addToast, Button, Input, Select, SelectItem } from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import z from "zod";
import { motion, AnimatePresence } from "framer-motion";

const roles = [
    { id: "saler", name: "Vendedor / Saler" },
    { id: "admin", name: "Administrador" },
    { id: "recepcionista", name: "Recepcionista" },
    { id: "superadmin", name: "Superadministrador (Restringido)" },
];

const FormNewUser = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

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
            setLoading(false);
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Usuario Creado',
                        description: `${data.msg}`,
                        color: 'success',
                    });
                    router.push('/dashboard/administracion/usuarios');
                } else {
                    addToast({
                        title: 'Error de Registro',
                        description: `${data.msg}`,
                        color: 'danger',
                    });
                }
            }
        },
        onError: () => {
            setLoading(false);
            addToast({
                title: 'Error de Servidor',
                description: 'No se pudo registrar el usuario. Intente de nuevo.',
                color: 'danger',
            });
        },
    });

    const onSubmit = (data: z.infer<typeof createUserSchema>) => {
        setLoading(true);
        execute(data);
    };

    const isSubmitting = status === 'executing' || loading;

    return (
        <div className="relative">
            {/* Loading Modal */}
            <AnimatePresence>
                {isSubmitting && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-xl h-dvh w-dvw"
                    >
                        <div className="relative flex items-center justify-center">
                            <div className="animate-spin rounded-full h-24 w-24 border-4 border-lime-500/20 border-t-lime-400" />
                            <SparklesIcon className="w-8 h-8 text-lime-400 absolute animate-pulse" />
                        </div>
                        <p className="mt-6 text-sm font-semibold tracking-widest text-lime-400 uppercase">
                            Creando Cuenta de Usuario...
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="bg-zinc-900/80 border border-zinc-800/80 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6 relative overflow-hidden"
            >
                {/* Background Ambient Glow */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-lime-500/5 rounded-full blur-3xl pointer-events-none" />

                <div className="flex items-center gap-3 border-b border-zinc-800 pb-4">
                    <div className="p-2.5 rounded-2xl bg-lime-500/10 border border-lime-500/20 text-lime-400">
                        <UserIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-zinc-100">Datos Personales & Credenciales</h2>
                        <p className="text-xs text-zinc-400">Ingrese la información del usuario para generar sus accesos.</p>
                    </div>
                </div>

                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* Nombre */}
                        <Controller
                            control={form.control}
                            name="name"
                            render={({ field: { value, onChange }, fieldState: { error } }) => (
                                <Input
                                    name="name"
                                    label="Nombre"
                                    placeholder="Ingrese nombre"
                                    labelPlacement="outside"
                                    type="text"
                                    variant="bordered"
                                    value={value}
                                    onChange={onChange}
                                    isInvalid={!!error}
                                    errorMessage={error?.message}
                                    startContent={<UserIcon className="w-4 h-4 text-zinc-500 shrink-0" />}
                                    classNames={{
                                        label: "text-xs font-semibold uppercase tracking-wider text-zinc-300",
                                        inputWrapper: "bg-zinc-950/80 border-zinc-800 group-data-[focus=true]:border-lime-500 rounded-xl h-12",
                                        input: "text-zinc-100 placeholder:text-zinc-500 text-sm",
                                    }}
                                />
                            )}
                        />

                        {/* Apellidos */}
                        <Controller
                            control={form.control}
                            name="lastname"
                            render={({ field: { value, onChange }, fieldState: { error } }) => (
                                <Input
                                    name="lastname"
                                    label="Apellidos"
                                    placeholder="Ingrese apellidos"
                                    labelPlacement="outside"
                                    type="text"
                                    variant="bordered"
                                    value={value}
                                    onChange={onChange}
                                    isInvalid={!!error}
                                    errorMessage={error?.message}
                                    startContent={<UserIcon className="w-4 h-4 text-zinc-500 shrink-0" />}
                                    classNames={{
                                        label: "text-xs font-semibold uppercase tracking-wider text-zinc-300",
                                        inputWrapper: "bg-zinc-950/80 border-zinc-800 group-data-[focus=true]:border-lime-500 rounded-xl h-12",
                                        input: "text-zinc-100 placeholder:text-zinc-500 text-sm",
                                    }}
                                />
                            )}
                        />

                        {/* Username */}
                        <Controller
                            control={form.control}
                            name="username"
                            render={({ field: { value, onChange }, fieldState: { error } }) => (
                                <Input
                                    name="username"
                                    label="Nombre de Usuario (Username)"
                                    placeholder="ej: carlos.perez"
                                    labelPlacement="outside"
                                    type="text"
                                    variant="bordered"
                                    value={value}
                                    onChange={onChange}
                                    isInvalid={!!error}
                                    errorMessage={error?.message}
                                    startContent={<AtSymbolIcon className="w-4 h-4 text-zinc-500 shrink-0" />}
                                    classNames={{
                                        label: "text-xs font-semibold uppercase tracking-wider text-zinc-300",
                                        inputWrapper: "bg-zinc-950/80 border-zinc-800 group-data-[focus=true]:border-lime-500 rounded-xl h-12",
                                        input: "text-zinc-100 placeholder:text-zinc-500 text-sm font-mono",
                                    }}
                                />
                            )}
                        />

                        {/* Email */}
                        <Controller
                            control={form.control}
                            name="email"
                            render={({ field: { value, onChange }, fieldState: { error } }) => (
                                <Input
                                    name="email"
                                    label="Correo Electrónico"
                                    placeholder="usuario@sistema.com"
                                    labelPlacement="outside"
                                    type="email"
                                    variant="bordered"
                                    value={value}
                                    onChange={onChange}
                                    isInvalid={!!error}
                                    errorMessage={error?.message}
                                    startContent={<EnvelopeIcon className="w-4 h-4 text-zinc-500 shrink-0" />}
                                    classNames={{
                                        label: "text-xs font-semibold uppercase tracking-wider text-zinc-300",
                                        inputWrapper: "bg-zinc-950/80 border-zinc-800 group-data-[focus=true]:border-lime-500 rounded-xl h-12",
                                        input: "text-zinc-100 placeholder:text-zinc-500 text-sm",
                                    }}
                                />
                            )}
                        />

                        {/* Password */}
                        <Controller
                            control={form.control}
                            name="password"
                            render={({ field: { value, onChange }, fieldState: { error } }) => (
                                <Input
                                    name="password"
                                    label="Contraseña de Acceso"
                                    placeholder="••••••••••••"
                                    labelPlacement="outside"
                                    type={showPassword ? "text" : "password"}
                                    variant="bordered"
                                    value={value}
                                    onChange={onChange}
                                    isInvalid={!!error}
                                    errorMessage={error?.message}
                                    startContent={<LockClosedIcon className="w-4 h-4 text-zinc-500 shrink-0" />}
                                    endContent={
                                        <button
                                            type="button"
                                            className="text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setShowPassword(!showPassword);
                                            }}
                                        >
                                            {showPassword ? (
                                                <EyeSlashIcon className="w-5 h-5" />
                                            ) : (
                                                <EyeIcon className="w-5 h-5" />
                                            )}
                                        </button>
                                    }
                                    classNames={{
                                        label: "text-xs font-semibold uppercase tracking-wider text-zinc-300",
                                        inputWrapper: "bg-zinc-950/80 border-zinc-800 group-data-[focus=true]:border-lime-500 rounded-xl h-12",
                                        input: "text-zinc-100 placeholder:text-zinc-500 text-sm",
                                    }}
                                />
                            )}
                        />

                        {/* Role Select */}
                        <Controller
                            name="role"
                            control={form.control}
                            render={({ field: { value, onChange }, fieldState: { error } }) => (
                                <Select
                                    name="role"
                                    items={roles}
                                    label="Rol en el Sistema"
                                    placeholder="Seleccione un rol de permisos"
                                    variant="bordered"
                                    labelPlacement="outside"
                                    disabledKeys={['superadmin']}
                                    selectedKeys={value ? [value] : []}
                                    onChange={onChange}
                                    isInvalid={!!error}
                                    errorMessage={error?.message}
                                    startContent={<ShieldCheckIcon className="w-4 h-4 text-zinc-500 shrink-0" />}
                                    classNames={{
                                        label: "text-xs font-semibold uppercase tracking-wider text-zinc-300",
                                        trigger: "bg-zinc-950/80 border-zinc-800 group-data-[focus=true]:border-lime-500 rounded-xl h-12 text-zinc-100",
                                        popoverContent: "bg-zinc-900 border border-zinc-800 text-zinc-100",
                                        value: "text-zinc-100 text-sm",
                                    }}
                                >
                                    {(role) => (
                                        <SelectItem key={role.id} textValue={role.name} className="text-zinc-100 data-[hover=true]:bg-zinc-800">
                                            {role.name}
                                        </SelectItem>
                                    )}
                                </Select>
                            )}
                        />
                    </div>

                    {/* Action Buttons Bar */}
                    <div className="pt-6 border-t border-zinc-800 flex items-center justify-end gap-3">
                        <Button
                            type="button"
                            variant="flat"
                            onPress={() => router.push('/dashboard/administracion/usuarios')}
                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl text-xs font-semibold px-5 h-11 cursor-pointer"
                        >
                            Cancelar
                        </Button>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-6 h-11 rounded-xl bg-linear-to-r from-lime-500 to-lime-400 text-zinc-950 font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-lime-500/20 hover:from-lime-400 hover:to-lime-300 transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <SparklesIcon className="w-4 h-4 stroke-[2.5]" />
                            <span>Crear Usuario</span>
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default FormNewUser;
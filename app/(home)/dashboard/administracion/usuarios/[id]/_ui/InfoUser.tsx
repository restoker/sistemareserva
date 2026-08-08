'use client';

import { Usuario } from '@/interfaces';
import { updateUsersAction } from '@/server/actions/usuario/update-user-action';
import { updateUserSchema } from '@/types/update-user-schema';
import {
    ArrowLeftIcon,
    UserIcon,
    EnvelopeIcon,
    AtSymbolIcon,
    LockClosedIcon,
    ShieldCheckIcon,
    SparklesIcon,
    EyeIcon,
    EyeSlashIcon,
    CheckCircleIcon,
    XCircleIcon,
    KeyIcon,
    PencilSquareIcon,
    IdentificationIcon
} from '@heroicons/react/24/outline';
import { addToast, Button, Input, Select, SelectItem } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

const roles = [
    { id: "saler", name: "Vendedor / Saler" },
    { id: "admin", name: "Administrador" },
    { id: "recepcionista", name: "Recepcionista" },
    { id: "encargado", name: "Encargado" },
    { id: "superadmin", name: "Superadministrador (Restringido)" }
];

const InfoUser = ({ user }: { user: Usuario }) => {
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const { execute, status } = useAction(updateUsersAction, {
        onSuccess: ({ data }) => {
            setLoading(false);
            if (data) {
                if (data.ok) {
                    addToast({
                        title: "Usuario Actualizado",
                        description: data.msg,
                        color: "success",
                    });
                    form.reset();
                    router.push('/dashboard/administracion/usuarios');
                } else {
                    addToast({
                        title: "Error al Actualizar",
                        description: data.msg,
                        color: "danger",
                    });
                }
            }
        },
        onError: () => {
            setLoading(false);
            addToast({
                title: "Error de Servidor",
                description: "Ocurrió un error al actualizar el usuario.",
                color: "danger",
            });
        }
    });

    const form = useForm<z.infer<typeof updateUserSchema>>({
        resolver: zodResolver(updateUserSchema),
        defaultValues: {
            id: user.id,
            newPassword: null,
            name: user.name || null,
            lastname: user.lastname || null,
            email: user.email || null,
            username: user.username || null,
            rol: (user.role as any) || null,
        }
    });

    const onSubmit = (data: z.infer<typeof updateUserSchema>) => {
        setLoading(true);
        const dataTosend = {
            id: data.id,
            email: data.email ?? null,
            name: data.name ?? null,
            lastname: data.lastname ?? null,
            username: data.username || null,
            password: data.newPassword ?? null,
            role: (data.rol) as "admin" | "superadmin" | "recepcionista" | "saler" | "encargado" ?? null,
        };
        execute(dataTosend);
    };

    const isSubmitting = status === 'executing' || loading;

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6 relative"
        >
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
                            Guardando Cambios de Usuario...
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Back Button Navigation */}
            <div className="flex items-center justify-between">
                <Link
                    href="/dashboard/administracion/usuarios"
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold transition-colors cursor-pointer"
                >
                    <ArrowLeftIcon className="w-4 h-4" />
                    <span>Volver a la Lista de Usuarios</span>
                </Link>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                    style={{
                        backgroundColor: user.is_active ? 'rgba(132, 204, 22, 0.1)' : 'rgba(244, 63, 94, 0.1)',
                        border: `1px solid ${user.is_active ? 'rgba(132, 204, 22, 0.25)' : 'rgba(244, 63, 94, 0.25)'}`,
                        color: user.is_active ? '#a3e635' : '#fb7185'
                    }}
                >
                    <span className={`h-2 w-2 rounded-full ${user.is_active ? 'bg-lime-400 animate-pulse' : 'bg-rose-500'}`} />
                    <span>Estado: {user.is_active ? 'Cuenta Activa' : 'Cuenta Inactiva'}</span>
                </div>
            </div>

            {/* User Profile Header Card */}
            <div className="rounded-3xl bg-zinc-900/80 border border-zinc-800/80 overflow-hidden backdrop-blur-xl shadow-2xl relative">
                {/* Cover Banner */}
                <div className="h-32 sm:h-40 bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-800 relative">
                    <div className="absolute inset-0 bg-lime-500/5 backdrop-blur-xs" />
                </div>

                <div className="px-6 sm:px-8 pb-6 pt-0 relative">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between -mt-16 sm:-mt-20 gap-4 mb-6">
                        <div className="flex items-end gap-5">
                            <img
                                className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl ring-4 ring-zinc-950 bg-zinc-800 object-cover shadow-2xl shrink-0"
                                src={user.image || 'https://images.unsplash.com/photo-1772371272174-392cf9cfabae?q=80&w=1480&auto=format&fit=crop'}
                                alt={`${user.name} ${user.lastname}`}
                            />
                            <div className="space-y-1 mb-1">
                                <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-100 tracking-tight">
                                    {user.name} {user.lastname}
                                </h1>
                                <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                                    <span className="inline-flex items-center gap-1 font-mono text-lime-400">
                                        <AtSymbolIcon className="w-3.5 h-3.5" />
                                        {user.username}
                                    </span>
                                    <span>•</span>
                                    <span className="inline-flex items-center gap-1">
                                        <EnvelopeIcon className="w-3.5 h-3.5 text-zinc-500" />
                                        {user.email}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-950/80 border border-zinc-800 text-zinc-300 text-xs font-mono">
                            <ShieldCheckIcon className="w-4 h-4 text-lime-400" />
                            <span className="capitalize">{user.role || 'Sin Rol'}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content 2-Column Bento Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Account Details Info Bento */}
                <div className="space-y-4">
                    <div className="bg-zinc-900/80 border border-zinc-800/80 rounded-3xl p-6 backdrop-blur-xl shadow-xl space-y-4">
                        <div className="flex items-center gap-2.5 text-zinc-100 font-bold text-sm border-b border-zinc-800 pb-3">
                            <IdentificationIcon className="w-4 h-4 text-lime-400" />
                            <span>Información de la Cuenta</span>
                        </div>

                        <div className="space-y-3.5 text-xs">
                            <div className="p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 space-y-1">
                                <span className="text-zinc-500 uppercase tracking-wider font-semibold text-[10px]">ID de Usuario</span>
                                <p className="text-zinc-200 font-mono break-all">{user.id}</p>
                            </div>

                            <div className="p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 space-y-1">
                                <span className="text-zinc-500 uppercase tracking-wider font-semibold text-[10px]">Nombre de Usuario</span>
                                <p className="text-zinc-200 font-mono">@{user.username}</p>
                            </div>

                            <div className="p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 space-y-1">
                                <span className="text-zinc-500 uppercase tracking-wider font-semibold text-[10px]">Correo Electrónico</span>
                                <p className="text-zinc-200">{user.email}</p>
                            </div>

                            <div className="p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 space-y-1">
                                <span className="text-zinc-500 uppercase tracking-wider font-semibold text-[10px]">Rol Asignado</span>
                                <p className="text-lime-400 font-semibold capitalize">{user.role}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Edit Form (2 Cols Span) */}
                <div className="lg:col-span-2">
                    <div className="bg-zinc-900/80 border border-zinc-800/80 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6 relative overflow-hidden">
                        <div className="flex items-center gap-3 border-b border-zinc-800 pb-4">
                            <div className="p-2.5 rounded-2xl bg-lime-500/10 border border-lime-500/20 text-lime-400">
                                <PencilSquareIcon className="w-6 h-6" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-zinc-100">Editar Datos & Permisos</h2>
                                <p className="text-xs text-zinc-400">Modifique la información o asigne un nuevo rol y credenciales al usuario.</p>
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
                                            value={value ?? ''}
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
                                            value={value ?? ''}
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
                                            placeholder="Ingrese nuevo username"
                                            labelPlacement="outside"
                                            type="text"
                                            variant="bordered"
                                            value={value ?? ''}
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

                                {/* Role Select */}
                                <Controller
                                    control={form.control}
                                    name="rol"
                                    render={({ field: { value, onChange }, fieldState: { error } }) => (
                                        <Select
                                            name="rol"
                                            items={roles}
                                            label="Asignar Nuevo Rol"
                                            placeholder="Seleccione un rol"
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
                                            {(rol) => (
                                                <SelectItem key={rol.id} textValue={rol.name} className="text-zinc-100 data-[hover=true]:bg-zinc-800">
                                                    {rol.name}
                                                </SelectItem>
                                            )}
                                        </Select>
                                    )}
                                />

                                {/* Password Input */}
                                <div className="sm:col-span-2">
                                    <Controller
                                        control={form.control}
                                        name="newPassword"
                                        render={({ field: { value, onChange }, fieldState: { error } }) => (
                                            <Input
                                                name="newPassword"
                                                label="Nueva Contraseña (Opcional)"
                                                placeholder="Dejar en blanco para mantener la contraseña actual"
                                                labelPlacement="outside"
                                                type={showPassword ? "text" : "password"}
                                                variant="bordered"
                                                value={value ?? ''}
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
                                </div>
                            </div>

                            {/* Submit Bar */}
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
                                    <span>Guardar Cambios</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default InfoUser;
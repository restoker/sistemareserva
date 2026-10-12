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
    PencilSquareIcon,
    IdentificationIcon,
    ArrowPathIcon,
    ArrowUpTrayIcon,
    TrashIcon,
    PhotoIcon,
} from '@heroicons/react/24/outline';
import { addToast, Button, Input, Select, SelectItem, Spinner } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import SignatureCanvas from 'react-signature-canvas';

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
    const [isMounted, setIsMounted] = useState(false);
    const [signatureMode, setSignatureMode] = useState<'draw' | 'upload'>('draw');
    const sigCanvasRef = useRef<SignatureCanvas | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const router = useRouter();

    useEffect(() => {
        setIsMounted(true);
    }, []);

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
            firma: user.firma || null,
        }
    });

    const firmaValue = form.watch('firma');
    const hasSignature = Boolean(firmaValue && firmaValue.trim().length > 0);

    const handleCaptureSignature = () => {
        if (!sigCanvasRef.current || sigCanvasRef.current.isEmpty()) {
            form.setValue('firma', null, { shouldValidate: true, shouldDirty: true });
            return;
        }
        try {
            const dataUrl = sigCanvasRef.current.getTrimmedCanvas().toDataURL('image/png');
            form.setValue('firma', dataUrl, { shouldValidate: true, shouldDirty: true });
        } catch (error) {
            const fallbackDataUrl = sigCanvasRef.current.toDataURL('image/png');
            form.setValue('firma', fallbackDataUrl, { shouldValidate: true, shouldDirty: true });
        }
    };

    const handleClearSignature = () => {
        if (sigCanvasRef.current) {
            sigCanvasRef.current.clear();
        }
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        form.setValue('firma', null, { shouldValidate: true, shouldDirty: true });
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            addToast({
                title: "Formato inválido",
                description: "Por favor seleccione una imagen (PNG, JPG, WebP o SVG).",
                color: "danger",
            });
            return;
        }

        if (file.size > 3 * 1024 * 1024) {
            addToast({
                title: "Archivo muy pesado",
                description: "La imagen de la firma no debe superar los 3MB.",
                color: "warning",
            });
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const dataUrl = event.target?.result as string;
            if (dataUrl) {
                form.setValue('firma', dataUrl, { shouldValidate: true, shouldDirty: true });
                addToast({
                    title: "Firma Cargada",
                    description: "La imagen de la firma se vinculó con éxito.",
                    color: "success",
                });
            }
        };
        reader.onerror = () => {
            addToast({
                title: "Error de Lectura",
                description: "No se pudo procesar la imagen de firma.",
                color: "danger",
            });
        };
        reader.readAsDataURL(file);
    };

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
            firma: data.firma ?? null,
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
                <div className="h-32 sm:h-40 bg-linear-to-r from-zinc-950 via-zinc-900 to-zinc-800 relative">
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
                                <span className="text-zinc-400 uppercase tracking-wider font-semibold text-[10px]">ID de Usuario</span>
                                <p className="text-zinc-200 font-mono break-all">{user.id}</p>
                            </div>

                            <div className="p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 space-y-1">
                                <span className="text-zinc-400 uppercase tracking-wider font-semibold text-[10px]">Nombre de Usuario</span>
                                <p className="text-zinc-200 font-mono">@{user.username}</p>
                            </div>

                            <div className="p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 space-y-1">
                                <span className="text-zinc-400 uppercase tracking-wider font-semibold text-[10px]">Correo Electrónico</span>
                                <p className="text-zinc-200">{user.email}</p>
                            </div>

                            <div className="p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 space-y-1">
                                <span className="text-zinc-400 uppercase tracking-wider font-semibold text-[10px]">Rol Asignado</span>
                                <p className="text-lime-400 font-semibold capitalize">{user.role}</p>
                            </div>

                            {user.firma && (
                                <div className="p-3.5 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 space-y-2">
                                    <span className="text-zinc-400 uppercase tracking-wider font-semibold text-[10px] flex items-center gap-1.5">
                                        <CheckCircleIcon className="w-3.5 h-3.5 text-lime-400" />
                                        Firma Registrada en BD
                                    </span>
                                    <div className="p-2.5 bg-zinc-950 rounded-xl border border-zinc-800/80 flex items-center justify-center">
                                        <img
                                            src={user.firma}
                                            alt="Firma actual del usuario"
                                            className="max-h-16 max-w-full object-contain filter drop-shadow-sm"
                                        />
                                    </div>
                                </div>
                            )}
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
                                                label: "!text-zinc-300 text-xs font-semibold uppercase tracking-wider",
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
                                                label: "!text-zinc-300 text-xs font-semibold uppercase tracking-wider",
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
                                                label: "!text-zinc-300 text-xs font-semibold uppercase tracking-wider",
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
                                                label: "!text-zinc-300 text-xs font-semibold uppercase tracking-wider",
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
                                                    label: "!text-zinc-300 text-xs font-semibold uppercase tracking-wider",
                                                    inputWrapper: "bg-zinc-950/80 border-zinc-800 group-data-[focus=true]:border-lime-500 rounded-xl h-12",
                                                    input: "text-zinc-100 placeholder:text-zinc-500 text-sm",
                                                }}
                                            />
                                        )}
                                    />
                                </div>
                            </div>

                            {/* Firma Digital del Usuario */}
                            <div className="pt-6 border-t border-zinc-800 space-y-4">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2.5 rounded-2xl bg-lime-500/10 border border-lime-500/20 text-lime-400">
                                            <PencilSquareIcon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-bold text-zinc-100 uppercase tracking-wider">
                                                Firma Digital del Usuario
                                            </h3>
                                            <p className="text-xs text-zinc-400">
                                                Firma autógrafa para validar contratos, comprobantes y reportes emitidos por el usuario.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 self-start sm:self-auto">
                                        {hasSignature ? (
                                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-lime-400 bg-lime-500/15 border border-lime-500/30 px-3 py-1 rounded-full shadow-sm">
                                                <CheckCircleIcon className="w-3.5 h-3.5" />
                                                Firma Vinculada
                                            </span>
                                        ) : (
                                            <span className="text-[11px] font-medium text-zinc-400 bg-zinc-800/70 border border-zinc-700/60 px-2.5 py-0.5 rounded-full">
                                                Sin Firma
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Selector de Modo: Dibujar vs Cargar Archivo */}
                                <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                                    <div className="inline-flex p-1 bg-zinc-950/80 border border-zinc-800 rounded-xl">
                                        <button
                                            type="button"
                                            onClick={() => setSignatureMode('draw')}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                                                signatureMode === 'draw'
                                                    ? 'bg-lime-500/20 text-lime-400 border border-lime-500/30 shadow-sm'
                                                    : 'text-zinc-400 hover:text-zinc-200'
                                            }`}
                                        >
                                            <PencilSquareIcon className="w-3.5 h-3.5" />
                                            <span>Dibujar en Pantalla</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setSignatureMode('upload')}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                                                signatureMode === 'upload'
                                                    ? 'bg-lime-500/20 text-lime-400 border border-lime-500/30 shadow-sm'
                                                    : 'text-zinc-400 hover:text-zinc-200'
                                            }`}
                                        >
                                            <ArrowUpTrayIcon className="w-3.5 h-3.5" />
                                            <span>Subir Imagen</span>
                                        </button>
                                    </div>

                                    {hasSignature && (
                                        <button
                                            type="button"
                                            onClick={handleClearSignature}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800/80 hover:bg-rose-500/15 border border-zinc-700/80 hover:border-rose-500/30 text-xs font-medium text-zinc-300 hover:text-rose-400 transition-all cursor-pointer active:scale-95"
                                        >
                                            <TrashIcon className="w-3.5 h-3.5" />
                                            <span>Limpiar Firma</span>
                                        </button>
                                    )}
                                </div>

                                {/* Contenedor del Área de Firma */}
                                {signatureMode === 'draw' ? (
                                    <div className="relative w-full rounded-2xl bg-zinc-950 border border-zinc-800 p-2 overflow-hidden shadow-inner group hover:border-zinc-700 transition-colors">
                                        {isMounted ? (
                                            <SignatureCanvas
                                                ref={sigCanvasRef}
                                                penColor="#a3e635"
                                                velocityFilterWeight={0.7}
                                                minWidth={1.5}
                                                maxWidth={3.5}
                                                onEnd={handleCaptureSignature}
                                                canvasProps={{
                                                    className:
                                                        'w-full h-44 sm:h-48 rounded-xl cursor-crosshair touch-none bg-zinc-950 block',
                                                    style: { touchAction: 'none' },
                                                }}
                                            />
                                        ) : (
                                            <div className="w-full h-44 sm:h-48 rounded-xl bg-zinc-950 flex items-center justify-center text-zinc-500 text-xs gap-2">
                                                <Spinner size="sm" color="success" />
                                                <span>Iniciando panel táctil de firma...</span>
                                            </div>
                                        )}

                                        {/* Línea Guía de Firma */}
                                        <div className="pointer-events-none absolute bottom-11 left-8 right-8 border-b border-dashed border-zinc-700/60 flex items-center justify-between text-[10px] text-zinc-600 font-mono select-none">
                                            <span>Línea guía de firma</span>
                                            <span className="font-sans font-bold">✕</span>
                                        </div>

                                        {/* Controles inferiores del canvas */}
                                        <div className="flex items-center justify-between pt-2 px-1 border-t border-zinc-800/80">
                                            <button
                                                type="button"
                                                onClick={handleClearSignature}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-xs font-semibold text-zinc-300 hover:text-white transition-all active:scale-95 cursor-pointer"
                                            >
                                                <ArrowPathIcon className="w-3.5 h-3.5" />
                                                <span>Limpiar Trazo</span>
                                            </button>

                                            <span className="text-[11px] text-zinc-500">
                                                {hasSignature
                                                    ? 'Trazo registrado ✓'
                                                    : 'Dibuja con el mouse, trackpad o pantalla táctil'}
                                            </span>
                                        </div>
                                    </div>
                                ) : (
                                    /* Modo Carga de Archivo */
                                    <div className="w-full rounded-2xl bg-zinc-950 border border-zinc-800 p-4 transition-colors">
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/png,image/jpeg,image/webp,image/svg+xml"
                                            onChange={handleFileUpload}
                                            className="hidden"
                                            id="user-signature-upload-edit"
                                        />

                                        {hasSignature ? (
                                            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 flex items-center justify-center max-w-[200px] max-h-24">
                                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                                        <img
                                                            src={firmaValue || ''}
                                                            alt="Firma del usuario"
                                                            className="max-h-20 max-w-full object-contain filter drop-shadow-sm"
                                                        />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-semibold text-zinc-200">Imagen de Firma Vinculada</p>
                                                        <p className="text-[11px] text-zinc-400">Esta firma se guardará para el usuario.</p>
                                                        <span className="inline-flex items-center gap-1 text-[10px] text-lime-400 font-mono mt-1">
                                                            <CheckCircleIcon className="w-3 h-3" />
                                                            Lista para guardar
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => fileInputRef.current?.click()}
                                                        className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5"
                                                    >
                                                        <ArrowUpTrayIcon className="w-3.5 h-3.5" />
                                                        <span>Reemplazar</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={handleClearSignature}
                                                        className="px-3 py-1.5 rounded-xl bg-zinc-800/80 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5"
                                                    >
                                                        <TrashIcon className="w-3.5 h-3.5" />
                                                        <span>Quitar</span>
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div
                                                onClick={() => fileInputRef.current?.click()}
                                                onDragOver={(e) => e.preventDefault()}
                                                onDrop={(e) => {
                                                    e.preventDefault();
                                                    const file = e.dataTransfer.files?.[0];
                                                    if (file) {
                                                        const syntheticEvent = { target: { files: [file] } } as any;
                                                        handleFileUpload(syntheticEvent);
                                                    }
                                                }}
                                                className="flex flex-col items-center justify-center border-2 border-dashed border-zinc-800 hover:border-lime-500/50 rounded-xl p-8 cursor-pointer transition-all hover:bg-lime-500/5 group"
                                            >
                                                <div className="p-3 rounded-full bg-zinc-900 border border-zinc-800 group-hover:border-lime-500/30 group-hover:text-lime-400 text-zinc-400 transition-colors mb-3">
                                                    <PhotoIcon className="w-6 h-6" />
                                                </div>
                                                <p className="text-xs font-semibold text-zinc-200 text-center">
                                                    Haz clic o arrastra un archivo de imagen de la firma
                                                </p>
                                                <p className="text-[11px] text-zinc-500 mt-1 text-center">
                                                    PNG (fondo transparente recomendado), JPG o WebP hasta 3MB
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}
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
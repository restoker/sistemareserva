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
    CheckCircleIcon,
    PencilSquareIcon,
    ArrowPathIcon,
    ArrowUpTrayIcon,
    TrashIcon,
    PhotoIcon,
} from "@heroicons/react/24/outline";
import { addToast, Button, Input, Select, SelectItem, Spinner } from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import z from "zod";
import { motion, AnimatePresence } from "framer-motion";
import SignatureCanvas from "react-signature-canvas";

const roles = [
    { id: "saler", name: "Vendedor / Saler" },
    { id: "admin", name: "Administrador" },
    { id: "recepcionista", name: "Recepcionista" },
    { id: "superadmin", name: "Superadministrador (Restringido)" },
];

const FormNewUser = () => {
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
            firma: '',
        },
    });

    const firmaValue = form.watch('firma');
    const hasSignature = Boolean(firmaValue && firmaValue.trim().length > 0);

    const handleCaptureSignature = () => {
        if (!sigCanvasRef.current || sigCanvasRef.current.isEmpty()) {
            form.setValue('firma', '', { shouldValidate: true, shouldDirty: true });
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
        form.setValue('firma', '', { shouldValidate: true, shouldDirty: true });
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            addToast({
                title: 'Formato inválido',
                description: 'Por favor seleccione una imagen (PNG, JPG, WebP o SVG).',
                color: 'danger',
            });
            return;
        }

        if (file.size > 3 * 1024 * 1024) {
            addToast({
                title: 'Archivo muy pesado',
                description: 'La imagen de la firma no debe superar los 3MB.',
                color: 'warning',
            });
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const dataUrl = event.target?.result as string;
            if (dataUrl) {
                form.setValue('firma', dataUrl, { shouldValidate: true, shouldDirty: true });
                addToast({
                    title: 'Firma Cargada',
                    description: 'La imagen de la firma se vinculó con éxito.',
                    color: 'success',
                });
            }
        };
        reader.onerror = () => {
            addToast({
                title: 'Error de Lectura',
                description: 'No se pudo procesar la imagen de firma.',
                color: 'danger',
            });
        };
        reader.readAsDataURL(file);
    };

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
                                    value={value}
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
                                        label: "!text-zinc-300 text-xs font-semibold uppercase tracking-wider",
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
                                        label: "!text-zinc-300 text-xs font-semibold uppercase tracking-wider",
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
                                        label: "!text-zinc-300 text-xs font-semibold uppercase tracking-wider",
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
                                        label: "!text-zinc-300 text-xs font-semibold uppercase tracking-wider",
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
                                        Firma Registrada
                                    </span>
                                ) : (
                                    <span className="text-[11px] font-medium text-zinc-400 bg-zinc-800/70 border border-zinc-700/60 px-2.5 py-0.5 rounded-full">
                                        Opcional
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
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${signatureMode === 'draw'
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
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${signatureMode === 'upload'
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
                                    id="user-signature-upload"
                                />

                                {hasSignature ? (
                                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 flex items-center justify-center max-w-[200px] max-h-24">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={firmaValue}
                                                    alt="Firma del usuario"
                                                    className="max-h-20 max-w-full object-contain filter drop-shadow-sm"
                                                />
                                            </div>
                                            <div>
                                                <p className="text-xs font-semibold text-zinc-200">Imagen de Firma Vinculada</p>
                                                <p className="text-[11px] text-zinc-400">Archivo listo para guardarse con el usuario.</p>
                                                <span className="inline-flex items-center gap-1 text-[10px] text-lime-400 font-mono mt-1">
                                                    <CheckCircleIcon className="w-3 h-3" />
                                                    Lista para vincular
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
'use client';

import { Usuario } from '@/interfaces';
import { updateUsersAction } from '@/server/actions/usuario/update-user-action';
import { updateUserSchema } from '@/types/update-user-schema';
import ModalActivarUsuario from '../../_ui/ModalActivarUsuario';
import ModalDesactivarUsuario from '../../_ui/ModalDesactivarUsuario';
import {
    ChevronLeftIcon,
    EyeIcon,
    EyeSlashIcon,
    ArrowPathIcon,
    ArrowUpTrayIcon,
    TrashIcon,
    PhotoIcon,
    PencilSquareIcon,
    ClipboardDocumentIcon,
    CheckIcon,
} from '@heroicons/react/24/outline';
import { addToast, cn } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { useRouter } from 'next/navigation';
import { useRef, useState, useSyncExternalStore } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import z from 'zod';
import Link from 'next/link';
import SignatureCanvas from 'react-signature-canvas';

const ROLES = [
    {
        id: 'recepcionista',
        name: 'Recepcionista',
        scope: 'Gestiona check-in, check-out, reservas y caja del turno.',
    },
    {
        id: 'encargado',
        name: 'Encargado',
        scope: 'Supervisa habitaciones, tarifas, reservas y operación diaria.',
    },
    {
        id: 'saler',
        name: 'Ventas',
        scope: 'Accede al punto de venta, inventario de market y comprobantes.',
    },
    {
        id: 'admin',
        name: 'Administrador',
        scope: 'Controla usuarios, configuración de empresa, reportes y facturación.',
    },
    {
        id: 'superadmin',
        name: 'Superadministrador (Restringido)',
        scope: 'Acceso total al sistema. No asignable desde este formulario.',
        disabled: true,
    },
] as const;

const ROLE_LABELS: Record<string, string> = {
    superadmin: 'Superadmin',
    admin: 'Administrador',
    encargado: 'Encargado',
    recepcionista: 'Recepcionista',
    saler: 'Ventas',
};

const AVATAR_TINTS = [
    'bg-sky-50 text-sky-900 border-sky-200',
    'bg-emerald-50 text-emerald-900 border-emerald-200',
    'bg-amber-50 text-amber-900 border-amber-200',
    'bg-rose-50 text-rose-900 border-rose-200',
    'bg-teal-50 text-teal-900 border-teal-200',
    'bg-zinc-100 text-zinc-800 border-zinc-200',
];

function getInitials(name?: string | null, lastname?: string | null, username?: string | null): string {
    const first = (name || '').trim().charAt(0);
    const second = (lastname || '').trim().charAt(0);
    if (first || second) return `${first}${second}`.toUpperCase();
    return (username || 'U').trim().slice(0, 2).toUpperCase();
}

function getAvatarTint(seed: string): string {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
        hash = (hash * 31 + seed.charCodeAt(i)) | 0;
    }
    return AVATAR_TINTS[Math.abs(hash) % AVATAR_TINTS.length];
}

function formatDisplayName(name?: string | null, lastname?: string | null, fallback?: string): string {
    const raw = `${name || ''} ${lastname || ''}`.trim();
    if (!raw) return fallback || 'Usuario';
    return raw.replace(/\b\p{L}/gu, (c) => c.toUpperCase());
}

function getRoleLabel(role?: Usuario['role'] | string | null): string {
    if (!role) return 'Sin rol';
    return ROLE_LABELS[role] ?? role;
}

const SIGNATURE_INK_COLOR = '#18181b';
const emptySubscribe = () => () => {};

const InfoUser = ({ user }: { user: Usuario }) => {
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const isMounted = useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false
    );
    const [signatureMode, setSignatureMode] = useState<'draw' | 'upload'>('draw');
    const [copiedId, setCopiedId] = useState(false);
    const [openActivate, setOpenActivate] = useState(false);
    const [openDeactivate, setOpenDeactivate] = useState(false);
    const [statusTargetId, setStatusTargetId] = useState('');

    const sigCanvasRef = useRef<SignatureCanvas | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const router = useRouter();

    const form = useForm<z.infer<typeof updateUserSchema>>({
        resolver: zodResolver(updateUserSchema),
        defaultValues: {
            id: user.id,
            newPassword: null,
            name: user.name || null,
            lastname: user.lastname || null,
            email: user.email || null,
            username: user.username || null,
            rol: user.role ?? null,
            firma: user.firma || null,
        },
    });

    const { execute, status } = useAction(updateUsersAction, {
        onSuccess: ({ data }) => {
            setLoading(false);
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Usuario actualizado',
                        description: data.msg,
                        color: 'success',
                    });
                    form.reset({
                        ...form.getValues(),
                        newPassword: null,
                    });
                    router.push('/dashboard/administracion/usuarios');
                    router.refresh();
                } else {
                    addToast({
                        title: 'Error al actualizar',
                        description: data.msg,
                        color: 'danger',
                    });
                }
            }
        },
        onError: () => {
            setLoading(false);
            addToast({
                title: 'Error de servidor',
                description: 'Ocurrió un error al actualizar el usuario.',
                color: 'danger',
            });
        },
    });

    const [watchedName, watchedLastname, watchedRole, firmaValue] = useWatch({
        control: form.control,
        name: ['name', 'lastname', 'rol', 'firma'],
    });

    const hasSignature = Boolean(firmaValue && firmaValue.trim().length > 0);
    const isActive = Boolean(user.is_active);
    const isSubmitting = status === 'executing' || loading;
    const isDirty = form.formState.isDirty;

    const fullName = formatDisplayName(user.name, user.lastname, user.username);
    const previewFullName = formatDisplayName(watchedName, watchedLastname, user.username);
    const initials = getInitials(user.name, user.lastname, user.username);
    const avatarTint = getAvatarTint(user.id || user.username);
    const selectedRoleInfo = ROLES.find((r) => r.id === watchedRole);
    const shortId = user.id.length > 10 ? `${user.id.slice(0, 8)}…` : user.id;

    const inputClass = (hasError?: boolean) =>
        cn(
            'h-10 w-full rounded-md border bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-500 focus:outline-none focus:ring-1 transition-colors',
            hasError
                ? 'border-rose-500 focus:border-rose-600 focus:ring-rose-600'
                : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
        );

    const handleCopyId = async () => {
        try {
            await navigator.clipboard.writeText(user.id);
            setCopiedId(true);
            setTimeout(() => setCopiedId(false), 1800);
        } catch {
            addToast({
                title: 'No se pudo copiar',
                description: 'Copia el identificador manualmente.',
                color: 'warning',
            });
        }
    };

    const handleCaptureSignature = () => {
        if (!sigCanvasRef.current || sigCanvasRef.current.isEmpty()) {
            form.setValue('firma', null, { shouldValidate: true, shouldDirty: true });
            return;
        }
        try {
            const dataUrl = sigCanvasRef.current.getTrimmedCanvas().toDataURL('image/png');
            form.setValue('firma', dataUrl, { shouldValidate: true, shouldDirty: true });
        } catch {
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
                title: 'Formato inválido',
                description: 'Seleccione una imagen en formato PNG, JPG, WebP o SVG.',
                color: 'danger',
            });
            return;
        }

        if (file.size > 3 * 1024 * 1024) {
            addToast({
                title: 'Archivo demasiado grande',
                description: 'La imagen de la firma no debe superar los 3 MB.',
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
                    title: 'Firma cargada',
                    description: 'La imagen quedó vinculada. Guarda los cambios para aplicarla.',
                    color: 'success',
                });
            }
        };
        reader.onerror = () => {
            addToast({
                title: 'Error de lectura',
                description: 'No se pudo procesar la imagen de firma.',
                color: 'danger',
            });
        };
        reader.readAsDataURL(file);
    };

    const onSubmit = (data: z.infer<typeof updateUserSchema>) => {
        setLoading(true);
        execute({
            id: data.id,
            email: data.email?.trim() || null,
            name: data.name?.trim() || null,
            lastname: data.lastname?.trim() || null,
            username: data.username?.trim() || null,
            newPassword: data.newPassword?.trim() || null,
            rol: data.rol ?? null,
            firma: data.firma ?? null,
        });
    };

    const openStatusModal = (activate: boolean) => {
        setStatusTargetId(user.id);
        if (activate) {
            setOpenActivate(true);
        } else {
            setOpenDeactivate(true);
        }
    };

    return (
        <div className="light-form space-y-8">
            <ModalActivarUsuario
                open={openActivate}
                setOpen={setOpenActivate}
                id={statusTargetId}
                setcurrentUserId={setStatusTargetId}
                userName={fullName}
            />
            <ModalDesactivarUsuario
                open={openDeactivate}
                setOpen={setOpenDeactivate}
                id={statusTargetId}
                setcurrentUserId={setStatusTargetId}
                userName={fullName}
            />

            {/* Header: Back Navigation + User Identity */}
            <header className="pb-6 border-b border-zinc-200 space-y-4">
                <Link
                    href="/dashboard/administracion/usuarios"
                    className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 rounded transition-colors"
                >
                    <ChevronLeftIcon className="size-3.5" aria-hidden="true" />
                    <span>Usuarios del sistema</span>
                </Link>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                        {user.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={user.image}
                                alt={fullName}
                                className="size-14 rounded-full object-cover border border-zinc-200 shrink-0"
                            />
                        ) : (
                            <span
                                aria-hidden="true"
                                className={cn(
                                    'size-14 rounded-full border flex items-center justify-center text-base font-semibold shrink-0 select-none',
                                    avatarTint
                                )}
                            >
                                {initials}
                            </span>
                        )}

                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 truncate">
                                    {fullName}
                                </h1>
                                <span
                                    className={cn(
                                        'inline-flex flex-none whitespace-nowrap items-center px-2 py-0.5 rounded text-xs font-medium border',
                                        isActive
                                            ? 'bg-emerald-50 text-emerald-950 border-emerald-200'
                                            : 'bg-rose-50 text-rose-950 border-rose-200'
                                    )}
                                >
                                    {isActive ? 'Activo' : 'Inactivo'}
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-zinc-600 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                <span>@{user.username}</span>
                                <span aria-hidden="true" className="text-zinc-400">·</span>
                                <span>{getRoleLabel(user.role)}</span>
                                {user.email && (
                                    <>
                                        <span aria-hidden="true" className="text-zinc-400">·</span>
                                        <span className="truncate">{user.email}</span>
                                    </>
                                )}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                        <button
                            type="button"
                            onClick={handleCopyId}
                            title={`Copiar ID completo: ${user.id}`}
                            aria-label="Copiar identificador de usuario"
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 hover:border-zinc-300 px-2.5 text-xs text-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                        >
                            <span className="tabular-nums">ID {shortId}</span>
                            {copiedId ? (
                                <CheckIcon className="size-3.5 text-emerald-700" aria-hidden="true" />
                            ) : (
                                <ClipboardDocumentIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                            )}
                            <span className="sr-only">{copiedId ? 'Copiado' : 'Copiar'}</span>
                        </button>
                    </div>
                </div>
            </header>

            <form
                id="edit-user-form"
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-8"
            >
                {/* Section 1: Personal Info & Role */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pb-8 border-b border-zinc-200">
                    <div className="lg:col-span-4 space-y-2 lg:pt-1">
                        <h2 className="text-base font-semibold text-zinc-950">
                            Datos personales y rol
                        </h2>
                        <p className="text-sm text-zinc-600 leading-relaxed">
                            Nombre visible en turnos, comprobantes emitidos y nivel de acceso dentro del hotel.
                        </p>
                        {selectedRoleInfo && (
                            <div className="pt-3 mt-3 border-t border-zinc-200 space-y-1">
                                <span className="block text-xs font-medium text-zinc-800">
                                    Alcance del rol: {getRoleLabel(selectedRoleInfo.id)}
                                </span>
                                <p className="text-xs text-zinc-600 leading-relaxed">
                                    {selectedRoleInfo.scope}
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-8 rounded-lg border border-zinc-200 bg-white p-5 sm:p-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Nombre */}
                            <div>
                                <label
                                    htmlFor="user-name"
                                    className="block text-sm font-medium text-zinc-800 mb-1.5"
                                >
                                    Nombre
                                </label>
                                <Controller
                                    control={form.control}
                                    name="name"
                                    render={({ field: { value, onChange, onBlur, ref }, fieldState: { error } }) => (
                                        <>
                                            <input
                                                ref={ref}
                                                id="user-name"
                                                name="name"
                                                type="text"
                                                placeholder="Ej. María"
                                                value={value ?? ''}
                                                onChange={onChange}
                                                onBlur={onBlur}
                                                aria-invalid={Boolean(error)}
                                                className={inputClass(Boolean(error))}
                                            />
                                            {error && (
                                                <p className="mt-1.5 text-xs text-rose-700">
                                                    {error.message}
                                                </p>
                                            )}
                                        </>
                                    )}
                                />
                            </div>

                            {/* Apellidos */}
                            <div>
                                <label
                                    htmlFor="user-lastname"
                                    className="block text-sm font-medium text-zinc-800 mb-1.5"
                                >
                                    Apellidos
                                </label>
                                <Controller
                                    control={form.control}
                                    name="lastname"
                                    render={({ field: { value, onChange, onBlur, ref }, fieldState: { error } }) => (
                                        <>
                                            <input
                                                ref={ref}
                                                id="user-lastname"
                                                name="lastname"
                                                type="text"
                                                placeholder="Ej. Paredes Ríos"
                                                value={value ?? ''}
                                                onChange={onChange}
                                                onBlur={onBlur}
                                                aria-invalid={Boolean(error)}
                                                className={inputClass(Boolean(error))}
                                            />
                                            {error && (
                                                <p className="mt-1.5 text-xs text-rose-700">
                                                    {error.message}
                                                </p>
                                            )}
                                        </>
                                    )}
                                />
                            </div>

                            {/* Username */}
                            <div>
                                <label
                                    htmlFor="user-username"
                                    className="block text-sm font-medium text-zinc-800 mb-1.5"
                                >
                                    Nombre de usuario
                                </label>
                                <Controller
                                    control={form.control}
                                    name="username"
                                    render={({ field: { value, onChange, onBlur, ref }, fieldState: { error } }) => (
                                        <>
                                            <div className="relative flex items-center">
                                                <span
                                                    aria-hidden="true"
                                                    className="pointer-events-none absolute left-3 text-sm text-zinc-500 select-none"
                                                >
                                                    @
                                                </span>
                                                <input
                                                    ref={ref}
                                                    id="user-username"
                                                    name="username"
                                                    type="text"
                                                    placeholder="usuario"
                                                    value={value ?? ''}
                                                    onChange={onChange}
                                                    onBlur={onBlur}
                                                    aria-invalid={Boolean(error)}
                                                    className={cn(inputClass(Boolean(error)), 'pl-7')}
                                                />
                                            </div>
                                            {error && (
                                                <p className="mt-1.5 text-xs text-rose-700">
                                                    {error.message}
                                                </p>
                                            )}
                                        </>
                                    )}
                                />
                            </div>

                            {/* Correo electrónico */}
                            <div>
                                <label
                                    htmlFor="user-email"
                                    className="block text-sm font-medium text-zinc-800 mb-1.5"
                                >
                                    Correo electrónico
                                </label>
                                <Controller
                                    control={form.control}
                                    name="email"
                                    render={({ field: { value, onChange, onBlur, ref }, fieldState: { error } }) => (
                                        <>
                                            <input
                                                ref={ref}
                                                id="user-email"
                                                name="email"
                                                type="email"
                                                placeholder="correo@soldeloriente.com"
                                                value={value ?? ''}
                                                onChange={onChange}
                                                onBlur={onBlur}
                                                aria-invalid={Boolean(error)}
                                                className={inputClass(Boolean(error))}
                                            />
                                            {error && (
                                                <p className="mt-1.5 text-xs text-rose-700">
                                                    {error.message}
                                                </p>
                                            )}
                                        </>
                                    )}
                                />
                            </div>

                            {/* Rol */}
                            <div className="sm:col-span-2">
                                <label
                                    htmlFor="user-role"
                                    className="block text-sm font-medium text-zinc-800 mb-1.5"
                                >
                                    Rol asignado
                                </label>
                                <Controller
                                    control={form.control}
                                    name="rol"
                                    render={({ field: { value, onChange, onBlur, ref }, fieldState: { error } }) => (
                                        <>
                                            <select
                                                ref={ref}
                                                id="user-role"
                                                name="rol"
                                                value={value ?? ''}
                                                onChange={(e) => onChange(e.target.value || null)}
                                                onBlur={onBlur}
                                                aria-invalid={Boolean(error)}
                                                className={cn(
                                                    inputClass(Boolean(error)),
                                                    'cursor-pointer'
                                                )}
                                            >
                                                <option value="" disabled>
                                                    Seleccione un rol
                                                </option>
                                                {ROLES.map((rol) => (
                                                    <option
                                                        key={rol.id}
                                                        value={rol.id}
                                                        disabled={'disabled' in rol && rol.disabled}
                                                    >
                                                        {rol.name}
                                                    </option>
                                                ))}
                                            </select>
                                            {error && (
                                                <p className="mt-1.5 text-xs text-rose-700">
                                                    {error.message}
                                                </p>
                                            )}
                                        </>
                                    )}
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 2: Security & Password */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pb-8 border-b border-zinc-200">
                    <div className="lg:col-span-4 space-y-2 lg:pt-1">
                        <h2 className="text-base font-semibold text-zinc-950">
                            Seguridad y contraseña
                        </h2>
                        <p className="text-sm text-zinc-600 leading-relaxed">
                            Asigna una nueva contraseña solo si necesitas restablecer el acceso de esta cuenta.
                        </p>
                    </div>

                    <div className="lg:col-span-8 rounded-lg border border-zinc-200 bg-white p-5 sm:p-6">
                        <div className="max-w-md">
                            <label
                                htmlFor="user-password"
                                className="block text-sm font-medium text-zinc-800 mb-1.5"
                            >
                                Nueva contraseña
                            </label>
                            <Controller
                                control={form.control}
                                name="newPassword"
                                render={({ field: { value, onChange, onBlur, ref }, fieldState: { error } }) => (
                                    <>
                                        <div className="relative">
                                            <input
                                                ref={ref}
                                                id="user-password"
                                                name="newPassword"
                                                type={showPassword ? 'text' : 'password'}
                                                autoComplete="new-password"
                                                placeholder="Dejar vacío para mantener la actual"
                                                value={value ?? ''}
                                                onChange={(e) => onChange(e.target.value || null)}
                                                onBlur={onBlur}
                                                aria-invalid={Boolean(error)}
                                                aria-describedby="user-password-help"
                                                className={cn(inputClass(Boolean(error)), 'pr-10')}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((prev) => !prev)}
                                                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                                className="absolute right-2 top-1/2 -translate-y-1/2 size-7 rounded flex items-center justify-center text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                            >
                                                {showPassword ? (
                                                    <EyeSlashIcon className="size-4" aria-hidden="true" />
                                                ) : (
                                                    <EyeIcon className="size-4" aria-hidden="true" />
                                                )}
                                            </button>
                                        </div>
                                        <p id="user-password-help" className="mt-1.5 text-xs text-zinc-600">
                                            Mínimo 4 caracteres. Si queda en blanco, se conserva la contraseña vigente.
                                        </p>
                                        {error && (
                                            <p className="mt-1 text-xs text-rose-700">
                                                {error.message}
                                            </p>
                                        )}
                                    </>
                                )}
                            />
                        </div>
                    </div>
                </section>

                {/* Section 3: Handwritten Signature + Live Document Preview */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pb-8 border-b border-zinc-200">
                    <div className="lg:col-span-4 space-y-4 lg:pt-1">
                        <div className="space-y-2">
                            <h2 className="text-base font-semibold text-zinc-950">
                                Firma autógrafa
                            </h2>
                            <p className="text-sm text-zinc-600 leading-relaxed">
                                Valida fichas de registro, contratos y reportes emitidos por este usuario.
                            </p>
                        </div>

                        {/* Live Preview: How the signature appears on a hotel document */}
                        <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-zinc-800">
                                    Vista previa en comprobante
                                </span>
                                <span
                                    className={cn(
                                        'inline-flex flex-none whitespace-nowrap items-center px-2 py-0.5 rounded text-xs font-medium border',
                                        hasSignature
                                            ? 'bg-emerald-50 text-emerald-950 border-emerald-200'
                                            : 'bg-white text-zinc-600 border-zinc-200'
                                    )}
                                >
                                    {hasSignature ? 'Vinculada' : 'Sin firma'}
                                </span>
                            </div>

                            <div className="rounded-md border border-zinc-200 bg-white px-4 py-5 flex flex-col items-center justify-center text-center">
                                <div className="h-16 w-full flex items-center justify-center">
                                    {hasSignature ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={firmaValue || ''}
                                            alt={`Firma de ${previewFullName}`}
                                            className="max-h-14 max-w-full object-contain"
                                        />
                                    ) : (
                                        <span className="text-xs text-zinc-600">
                                            Sin firma registrada
                                        </span>
                                    )}
                                </div>
                                <div className="w-44 border-t border-zinc-300 mt-2 pt-2">
                                    <p className="text-xs font-medium text-zinc-900 truncate">
                                        {previewFullName}
                                    </p>
                                    <p className="text-xs text-zinc-600 truncate">
                                        {getRoleLabel(watchedRole)} · Sol del Oriente
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-8 rounded-lg border border-zinc-200 bg-white p-5 sm:p-6 space-y-4">
                        {/* Mode Switcher & Clear Action */}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div
                                role="tablist"
                                aria-label="Método de captura de firma"
                                className="inline-flex p-1 rounded-md bg-zinc-100 border border-zinc-200"
                            >
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={signatureMode === 'draw'}
                                    onClick={() => setSignatureMode('draw')}
                                    className={cn(
                                        'inline-flex h-8 items-center gap-1.5 px-3 rounded text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-zinc-900',
                                        signatureMode === 'draw'
                                            ? 'bg-white text-zinc-950 border border-zinc-200'
                                            : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
                                    )}
                                >
                                    <PencilSquareIcon className="size-3.5" aria-hidden="true" />
                                    <span>Dibujar</span>
                                </button>
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={signatureMode === 'upload'}
                                    onClick={() => setSignatureMode('upload')}
                                    className={cn(
                                        'inline-flex h-8 items-center gap-1.5 px-3 rounded text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-zinc-900',
                                        signatureMode === 'upload'
                                            ? 'bg-white text-zinc-950 border border-zinc-200'
                                            : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
                                    )}
                                >
                                    <ArrowUpTrayIcon className="size-3.5" aria-hidden="true" />
                                    <span>Subir imagen</span>
                                </button>
                            </div>

                            {hasSignature && (
                                <button
                                    type="button"
                                    onClick={handleClearSignature}
                                    className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-zinc-600 hover:text-rose-700 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                >
                                    <TrashIcon className="size-3.5" aria-hidden="true" />
                                    <span>Quitar firma</span>
                                </button>
                            )}
                        </div>

                        {signatureMode === 'draw' ? (
                            <div className="space-y-2.5">
                                <div className="relative w-full rounded-md border border-zinc-300 bg-white overflow-hidden">
                                    {isMounted ? (
                                        <SignatureCanvas
                                            ref={sigCanvasRef}
                                            penColor={SIGNATURE_INK_COLOR}
                                            velocityFilterWeight={0.7}
                                            minWidth={1.5}
                                            maxWidth={3}
                                            onEnd={handleCaptureSignature}
                                            canvasProps={{
                                                'aria-label': 'Área para dibujar la firma autógrafa',
                                                className:
                                                    'w-full h-44 sm:h-48 cursor-crosshair touch-none bg-white block',
                                                style: { touchAction: 'none' },
                                            }}
                                        />
                                    ) : (
                                        <div className="w-full h-44 sm:h-48 bg-zinc-50 flex items-center justify-center text-xs text-zinc-600">
                                            Preparando panel de firma...
                                        </div>
                                    )}

                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute bottom-8 left-6 right-6 border-b border-dashed border-zinc-300 flex items-center justify-between text-xs text-zinc-500 pb-1 select-none"
                                    >
                                        <span>Línea de firma</span>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <button
                                        type="button"
                                        onClick={handleClearSignature}
                                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3 text-xs font-medium text-zinc-800 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                    >
                                        <ArrowPathIcon className="size-3.5 text-zinc-600" aria-hidden="true" />
                                        <span>Limpiar trazo</span>
                                    </button>
                                    <span className="text-xs text-zinc-600">
                                        {hasSignature
                                            ? 'Trazo capturado. Guarda para aplicar los cambios.'
                                            : 'Dibuja con mouse, trackpad o pantalla táctil.'}
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                                    onChange={handleFileUpload}
                                    className="hidden"
                                    id="user-signature-upload-edit"
                                    aria-describedby="signature-upload-help"
                                />

                                <div
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        const file = e.dataTransfer.files?.[0];
                                        if (file) {
                                            const syntheticEvent = {
                                                target: { files: [file] },
                                            } as unknown as React.ChangeEvent<HTMLInputElement>;
                                            handleFileUpload(syntheticEvent);
                                        }
                                    }}
                                    className="flex flex-col items-center justify-center rounded-md border border-dashed border-zinc-300 bg-zinc-50/70 hover:border-zinc-400 p-7 text-center transition-colors"
                                >
                                    <PhotoIcon className="size-6 text-zinc-500 mb-2" aria-hidden="true" />
                                    <p className="text-sm font-medium text-zinc-900">
                                        {hasSignature
                                            ? 'Reemplazar imagen de firma'
                                            : 'Cargar archivo de firma'}
                                    </p>
                                    <p id="signature-upload-help" className="text-xs text-zinc-600 mt-1">
                                        PNG con fondo transparente recomendado, JPG, WebP o SVG hasta 3 MB.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="mt-4 inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3 text-xs font-medium text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                    >
                                        <ArrowUpTrayIcon className="size-3.5 text-zinc-600" aria-hidden="true" />
                                        <span>{hasSignature ? 'Seleccionar otra imagen' : 'Seleccionar archivo'}</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                {/* Form Action Bar */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center">
                    <div className="lg:col-span-4">
                        <p className="text-xs text-zinc-600">
                            {isDirty
                                ? 'Hay cambios pendientes por guardar.'
                                : 'Sin modificaciones pendientes.'}
                        </p>
                    </div>

                    <div className="lg:col-span-8 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
                        <Link
                            href="/dashboard/administracion/usuarios"
                            className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-4 text-sm font-medium text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                        >
                            Cancelar
                        </Link>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-zinc-900 hover:bg-zinc-800 disabled:opacity-60 px-4 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer disabled:cursor-not-allowed"
                        >
                            {isSubmitting && (
                                <span
                                    aria-hidden="true"
                                    className="size-3.5 rounded-full border-2 border-zinc-400 border-t-white animate-spin"
                                />
                            )}
                            <span>{isSubmitting ? 'Guardando...' : 'Guardar cambios'}</span>
                        </button>
                    </div>
                </div>
            </form>

            {/* Section 4: Account Access / Destructive Action (Separated at Bottom) */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pt-8 border-t border-zinc-200">
                <div className="lg:col-span-4 space-y-2 lg:pt-1">
                    <h2 className="text-base font-semibold text-zinc-950">
                        Estado de la cuenta
                    </h2>
                    <p className="text-sm text-zinc-600 leading-relaxed">
                        Habilita o suspende el acceso de este usuario al panel sin perder su historial operativo.
                    </p>
                </div>

                <div className="lg:col-span-8 rounded-lg border border-zinc-200 bg-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-zinc-950">
                            {isActive ? 'Cuenta habilitada para iniciar sesión' : 'Cuenta suspendida temporalmente'}
                        </p>
                        <p className="text-xs text-zinc-600 leading-relaxed">
                            {isActive
                                ? 'Desactivar la cuenta impedirá el acceso de inmediato hasta que un administrador la reactive.'
                                : 'Al reactivar la cuenta, el usuario recuperará el acceso según su rol asignado.'}
                        </p>
                    </div>

                    {isActive ? (
                        <button
                            type="button"
                            onClick={() => openStatusModal(false)}
                            className="inline-flex h-9 flex-none items-center justify-center rounded-md border border-rose-300 bg-white hover:bg-rose-50 hover:border-rose-400 px-3.5 text-sm font-medium text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 transition-colors cursor-pointer self-start sm:self-center"
                        >
                            Desactivar cuenta
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={() => openStatusModal(true)}
                            className="inline-flex h-9 flex-none items-center justify-center rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3.5 text-sm font-medium text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer self-start sm:self-center"
                        >
                            Activar cuenta
                        </button>
                    )}
                </div>
            </section>
        </div>
    );
};

export default InfoUser;

'use client';

import { useEffect, useState, useRef, useCallback } from "react";
import z from "zod";
import { crearLugarSchema } from "@/types/crear-lugar-schema";
import {
    ClipboardDocumentCheckIcon,
    PhotoIcon,
    ArrowUpTrayIcon,
    XMarkIcon,
    SparklesIcon,
    BuildingStorefrontIcon,
} from "@heroicons/react/24/outline";
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Button,
    Input,
    addToast,
    Switch,
} from "@heroui/react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import { useRouter, useSearchParams } from "next/navigation";
import { crearLugarAction } from "@/server/actions/lugarventa/crear-lugar-action";
import { getLugarAction } from "@/server/actions/lugarventa/get-lugar-action";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB

interface ModalNewLugarFormProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    onClose: () => void;
}

const ModalNewLugarForm = ({ isOpen, onOpenChange, onClose }: ModalNewLugarFormProps) => {
    const [loading, setLoading] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [existingImage, setExistingImage] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const searchParams = useSearchParams();
    const editMode = searchParams.get('id');
    const router = useRouter();

    const form = useForm<z.input<typeof crearLugarSchema>>({
        mode: "all",
        resolver: zodResolver(crearLugarSchema),
        defaultValues: {
            id: '',
            nombre: '',
            activo: true,
            imagen: undefined,
        },
    });

    const resetFormState = useCallback(() => {
        form.reset({
            id: '',
            nombre: '',
            activo: true,
            imagen: undefined,
        });
        setImagePreview(null);
        setExistingImage(null);
        setIsDragging(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }, [form]);

    const { execute, status } = useAction(crearLugarAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: "Operación exitosa",
                        description: data.msg,
                        color: "success",
                    });
                    resetFormState();
                    onClose();
                    if (editMode) router.push('/dashboard/market/lugar');
                } else {
                    addToast({
                        title: "Error",
                        description: data.msg,
                        color: "danger",
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: "Error del servidor",
                description: "No se pudo procesar el lugar de venta. Intente nuevamente.",
                color: "danger",
            });
        },
    });

    const checkLugar = useCallback(async (lugarId: string) => {
        setLoading(true);
        const { ok, data: lugar, msg } = await getLugarAction(lugarId);
        setLoading(false);

        if (!ok) {
            addToast({
                title: 'Error',
                description: msg,
                timeout: 2500,
                shouldShowTimeoutProgress: true,
                variant: 'bordered',
                color: 'danger',
            });
            router.push('/dashboard/market/lugar');
            return;
        }

        if (lugar) {
            form.setValue('nombre', lugar.nombre);
            form.setValue('activo', lugar.activo ?? true);
            form.setValue('id', lugarId);
            if (lugar.imagen) {
                setExistingImage(lugar.imagen);
            } else {
                setExistingImage(null);
            }
            setImagePreview(null);
        }
    }, [form, router]);

    useEffect(() => {
        if (isOpen && editMode) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            checkLugar(editMode);
        }
    }, [isOpen, editMode, checkLugar]);

    const handleFile = (file: File) => {
        if (file.size > MAX_IMAGE_SIZE) {
            form.setError('imagen', {
                type: 'manual',
                message: 'La imagen supera los 2MB permitidos.',
            });
            return;
        }

        const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
        if (!validTypes.includes(file.type)) {
            form.setError('imagen', {
                type: 'manual',
                message: 'Formato no válido. Use JPG, PNG o WEBP.',
            });
            return;
        }

        form.clearErrors('imagen');

        // Crear DataTransfer para simular FileList
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        form.setValue('imagen', dataTransfer.files, { shouldValidate: true });

        const reader = new FileReader();
        reader.onload = (e) => {
            const result = e.target?.result;
            if (result) {
                setImagePreview(result.toString());
            }
        };
        reader.readAsDataURL(file);
    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleFile(file);
        }
    };

    const handleRemoveSelectedImage = () => {
        setImagePreview(null);
        form.setValue('imagen', undefined, { shouldValidate: true });
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) {
            handleFile(file);
        }
    };

    const onSubmit = (data: z.input<typeof crearLugarSchema>) => {
        execute(data);
    };

    const isSubmitting = status === 'executing';
    const displayImage = imagePreview || existingImage;

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            resetFormState();
        }
        onOpenChange(open);
    };

    return (
        <>
            {(isSubmitting || loading) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md">
                    <div className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl">
                        <div className="animate-spin rounded-full h-9 w-9 border-b-2 border-lime-400" />
                        <span className="text-xs font-semibold text-zinc-300">
                            {loading ? "Cargando datos del lugar..." : "Guardando información..."}
                        </span>
                    </div>
                </div>
            )}

            <Modal
                isDismissable={!isSubmitting}
                backdrop="blur"
                isOpen={isOpen}
                placement="center"
                size="lg"
                onOpenChange={handleOpenChange}
                data-ui="modal"
                classNames={{
                    base: "bg-zinc-900/95 border border-zinc-800 text-zinc-100 shadow-2xl rounded-2xl sm:rounded-3xl",
                    header: "border-b border-zinc-800/80 px-6 py-4",
                    body: "px-6 py-5 space-y-4",
                    footer: "border-t border-zinc-800/80 px-6 py-3.5",
                    closeButton: "hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100",
                }}
            >
                <ModalContent>
                    {(modalClose) => (
                        <>
                            <ModalHeader className="flex items-center gap-3">
                                <div className="p-2 rounded-xl bg-lime-500/10 text-lime-400 border border-lime-500/20">
                                    <BuildingStorefrontIcon className="w-5 h-5" />
                                </div>
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                                            {editMode ? 'Editar Punto de Venta' : 'Nuevo Punto de Venta'}
                                        </h2>
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-lime-500/10 text-lime-400 border border-lime-500/30">
                                            <SparklesIcon className="w-3 h-3" />
                                            {editMode ? 'Edición' : 'Creación'}
                                        </span>
                                    </div>
                                    <p className="text-xs text-zinc-400 font-normal">
                                        {editMode
                                            ? 'Modifica los datos del lugar y su imagen representativa.'
                                            : 'Registra un nuevo punto comercial en el sistema de ventas.'}
                                    </p>
                                </div>
                            </ModalHeader>

                            <form onSubmit={form.handleSubmit(onSubmit)}>
                                <ModalBody>
                                    {/* Nombre Field */}
                                    <div className="space-y-1.5">
                                        <label htmlFor="nombre-lugar" className="text-xs font-semibold text-zinc-300">
                                            Nombre del Lugar <span className="text-rose-400">*</span>
                                        </label>
                                        <Controller
                                            control={form.control}
                                            name="nombre"
                                            render={({ field: { onChange, value } }) => (
                                                <Input
                                                    id="nombre-lugar"
                                                    value={value}
                                                    onChange={onChange}
                                                    endContent={
                                                        <ClipboardDocumentCheckIcon
                                                            className="text-zinc-500 pointer-events-none shrink-0 w-5 h-5"
                                                        />
                                                    }
                                                    placeholder="Ej. Bar Central, Recepción, Restaurante..."
                                                    variant="bordered"
                                                    aria-describedby="nombre-error"
                                                    classNames={{
                                                        inputWrapper:
                                                            "bg-zinc-950/60 border-zinc-800 hover:border-zinc-700 focus-within:!border-lime-500 rounded-xl transition-colors",
                                                        input: "text-zinc-100 placeholder:text-zinc-500 text-sm font-medium",
                                                    }}
                                                    isInvalid={Boolean(form.formState.errors.nombre)}
                                                />
                                            )}
                                        />
                                        {form.formState.errors.nombre && (
                                            <p id="nombre-error" className="text-rose-400 text-xs mt-1">
                                                {form.formState.errors.nombre.message}
                                            </p>
                                        )}
                                    </div>

                                    {/* Image Upload Area */}
                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between">
                                            <label className="text-xs font-semibold text-zinc-300">
                                                Imagen del Lugar
                                            </label>
                                            <span className="text-[11px] text-zinc-400 font-normal">
                                                JPG, PNG, WEBP · Máx. 2MB
                                            </span>
                                        </div>

                                        {displayImage ? (
                                            /* Image Preview State */
                                            <div className="relative rounded-xl border border-zinc-800 bg-zinc-950/60 p-3 flex flex-col sm:flex-row items-center gap-4">
                                                <div className="relative h-28 w-28 shrink-0 rounded-lg overflow-hidden border border-zinc-700/60 bg-zinc-900 flex items-center justify-center">
                                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                                    <img
                                                        src={displayImage}
                                                        alt="Vista previa del lugar"
                                                        className="h-full w-full object-cover"
                                                    />
                                                </div>

                                                <div className="flex flex-col gap-2 flex-1 w-full text-center sm:text-left">
                                                    <div className="flex items-center justify-center sm:justify-start gap-2">
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-lime-500/10 text-lime-400 border border-lime-500/20">
                                                            {imagePreview ? 'Nueva imagen cargada' : 'Imagen actual'}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-zinc-400">
                                                        {imagePreview
                                                            ? 'Esta imagen reemplazará la anterior al guardar los cambios.'
                                                            : 'Punto comercial con fotografía asignada.'}
                                                    </p>
                                                    <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="flat"
                                                            className="text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg"
                                                            startContent={<ArrowUpTrayIcon className="w-3.5 h-3.5" />}
                                                            onPress={() => fileInputRef.current?.click()}
                                                        >
                                                            Cambiar imagen
                                                        </Button>
                                                        {imagePreview && (
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                variant="light"
                                                                className="text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 rounded-lg"
                                                                startContent={<XMarkIcon className="w-3.5 h-3.5" />}
                                                                onPress={handleRemoveSelectedImage}
                                                            >
                                                                Descartar nueva
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            /* Empty Upload Dropzone */
                                            <div
                                                onDragOver={handleDragOver}
                                                onDragLeave={handleDragLeave}
                                                onDrop={handleDrop}
                                                onClick={() => fileInputRef.current?.click()}
                                                className={`group relative flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed cursor-pointer transition-colors duration-200 ${
                                                    isDragging
                                                        ? 'border-lime-400 bg-lime-500/10'
                                                        : 'border-zinc-800 hover:border-zinc-700 bg-zinc-950/40 hover:bg-zinc-950/70'
                                                }`}
                                            >
                                                <div className="p-3 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 group-hover:text-lime-400 group-hover:border-lime-500/30 transition-colors mb-2">
                                                    <PhotoIcon className="w-6 h-6" />
                                                </div>
                                                <span className="text-xs sm:text-sm font-semibold text-zinc-200 group-hover:text-white">
                                                    Arrastra y suelta tu imagen aquí o <span className="text-lime-400 underline underline-offset-2">explora</span>
                                                </span>
                                                <span className="text-[11px] text-zinc-500 mt-1">
                                                    Formatos soportados: JPG, PNG, WEBP (hasta 2MB)
                                                </span>
                                            </div>
                                        )}

                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            className="sr-only"
                                            accept="image/png, image/jpeg, image/webp, image/jpg"
                                            onChange={handleFileInputChange}
                                        />

                                        {form.formState.errors.imagen && (
                                            <p className="text-rose-400 text-xs mt-1">
                                                {form.formState.errors.imagen.message as string}
                                            </p>
                                        )}
                                    </div>

                                    {/* Activo Switch */}
                                    <div className="pt-2">
                                        <Controller
                                            control={form.control}
                                            name="activo"
                                            render={({ field: { onChange, value } }) => (
                                                <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/40 border border-zinc-800">
                                                    <div className="flex flex-col">
                                                        <span className="text-xs font-semibold text-zinc-200">
                                                            Estado Operativo
                                                        </span>
                                                        <span className="text-[11px] text-zinc-400">
                                                            Habilita o deshabilita este punto de venta en el sistema.
                                                        </span>
                                                    </div>
                                                    <Switch
                                                        isSelected={Boolean(value)}
                                                        onValueChange={onChange}
                                                        color="success"
                                                        size="sm"
                                                        aria-label="Estado activo del lugar de venta"
                                                    />
                                                </div>
                                            )}
                                        />
                                    </div>
                                </ModalBody>

                                <ModalFooter>
                                    <Button
                                        type="button"
                                        variant="flat"
                                        className="text-xs font-semibold text-zinc-400 hover:text-zinc-200 bg-zinc-800/60 hover:bg-zinc-800 rounded-xl"
                                        onPress={() => {
                                            if (editMode) {
                                                resetFormState();
                                                router.push('/dashboard/market/lugar');
                                            }
                                            modalClose();
                                        }}
                                    >
                                        Cancelar
                                    </Button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="inline-flex items-center justify-center gap-1.5 bg-lime-400 hover:bg-lime-500 text-zinc-950 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <span className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-zinc-950" />
                                                <span>Guardando...</span>
                                            </>
                                        ) : (
                                            <span>{editMode ? 'Actualizar Lugar' : 'Crear Punto de Venta'}</span>
                                        )}
                                    </button>
                                </ModalFooter>
                            </form>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </>
    );
};

export default ModalNewLugarForm;
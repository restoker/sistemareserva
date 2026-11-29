'use client';

import { useState, useRef } from "react";
import z from "zod";
import { crearLugarSchema } from "@/types/crear-lugar-schema";
import {
    ClipboardDocumentCheckIcon,
    PhotoIcon,
    ArrowUpTrayIcon,
    XMarkIcon,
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
import { useRouter } from "next/navigation";
import { crearLugarAction } from "@/server/actions/lugarventa/crear-lugar-action";
import { Lugar } from "@/interfaces";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB

interface ModalNewLugarFormProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    onClose: () => void;
    lugar: Lugar | null;
    sessionKey: number;
}

interface LugarFormContentProps {
    lugar: Lugar | null;
    isSubmitting: boolean;
    onSubmitData: (data: z.input<typeof crearLugarSchema>) => void;
    onCancel: () => void;
}

const LugarFormContent = ({
    lugar,
    isSubmitting,
    onSubmitData,
    onCancel,
}: LugarFormContentProps) => {
    const isEditMode = Boolean(lugar?.id);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const form = useForm<z.input<typeof crearLugarSchema>>({
        mode: "all",
        resolver: zodResolver(crearLugarSchema),
        defaultValues: {
            id: lugar?.id ?? '',
            nombre: lugar?.nombre ?? '',
            activo: lugar?.activo ?? true,
            imagen: undefined,
        },
    });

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

    const displayImage = imagePreview || lugar?.imagen || null;

    return (
        <>
            <ModalHeader className="flex flex-col gap-0.5">
                <h2 className="text-base font-semibold text-zinc-950 tracking-tight">
                    {isEditMode ? 'Editar punto de venta' : 'Nuevo punto de venta'}
                </h2>
                <p className="text-xs text-zinc-600 font-normal">
                    {isEditMode
                        ? 'Actualiza el nombre, la fotografía o el estado operativo del punto.'
                        : 'Registra una nueva ubicación o almacén para asignar productos y ventas.'}
                </p>
            </ModalHeader>

            <form onSubmit={form.handleSubmit(onSubmitData)}>
                <ModalBody>
                    {/* Nombre Field */}
                    <div className="space-y-1.5">
                        <label
                            htmlFor="nombre-lugar"
                            className="block text-xs font-medium text-zinc-800"
                        >
                            Nombre del punto de venta <span className="text-[#c4242a]">*</span>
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
                                            className="text-zinc-500 pointer-events-none shrink-0 w-4 h-4"
                                        />
                                    }
                                    placeholder="Ej. Bar Central, Recepción, Restaurante..."
                                    variant="bordered"
                                    aria-describedby="nombre-error"
                                    classNames={{
                                        inputWrapper:
                                            "bg-white border border-zinc-300 hover:border-zinc-400 focus-within:!border-zinc-900 rounded-md shadow-none transition-colors h-10",
                                        input: "text-zinc-950 placeholder:text-zinc-600 text-sm",
                                    }}
                                    isInvalid={Boolean(form.formState.errors.nombre)}
                                />
                            )}
                        />
                        {form.formState.errors.nombre && (
                            <p id="nombre-error" className="text-[#c4242a] text-xs mt-1">
                                {form.formState.errors.nombre.message}
                            </p>
                        )}
                    </div>

                    {/* Image Upload Area */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <label className="text-xs font-medium text-zinc-800">
                                Fotografía del lugar
                            </label>
                            <span className="text-[11px] text-zinc-600 font-normal">
                                JPG, PNG o WEBP · Máx. 2 MB
                            </span>
                        </div>

                        {displayImage ? (
                            /* Image Preview State */
                            <div className="relative rounded-lg border border-zinc-200 bg-zinc-50 p-3 flex flex-col sm:flex-row items-center gap-4">
                                <div className="relative h-24 w-24 shrink-0 rounded-md overflow-hidden border border-zinc-200 bg-white flex items-center justify-center">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={displayImage}
                                        alt="Vista previa del lugar"
                                        className="h-full w-full object-cover"
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5 flex-1 w-full text-center sm:text-left">
                                    <span className="text-xs font-medium text-zinc-900">
                                        {imagePreview ? 'Nueva imagen seleccionada' : 'Imagen actual'}
                                    </span>
                                    <p className="text-xs text-zinc-600">
                                        {imagePreview
                                            ? 'Reemplazará la fotografía anterior al guardar los cambios.'
                                            : 'Fotografía asignada a este punto de venta.'}
                                    </p>
                                    <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="bordered"
                                            className="h-8 text-xs font-medium bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-300 rounded-md"
                                            startContent={<ArrowUpTrayIcon className="w-3.5 h-3.5 text-zinc-600" />}
                                            onPress={() => fileInputRef.current?.click()}
                                        >
                                            Cambiar imagen
                                        </Button>
                                        {imagePreview && (
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="light"
                                                className="h-8 text-xs font-medium text-[#c4242a] hover:bg-[#ffedea] rounded-md"
                                                startContent={<XMarkIcon className="w-3.5 h-3.5" />}
                                                onPress={handleRemoveSelectedImage}
                                            >
                                                Descartar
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
                                className={`group relative flex flex-col items-center justify-center p-6 rounded-lg border border-dashed cursor-pointer transition-colors duration-150 ${
                                    isDragging
                                        ? 'border-[#1d5fbf] bg-blue-50/50'
                                        : 'border-zinc-300 hover:border-zinc-400 bg-zinc-50 hover:bg-zinc-100/70'
                                }`}
                            >
                                <PhotoIcon className="w-6 h-6 text-zinc-500 group-hover:text-zinc-800 transition-colors mb-2" />
                                <span className="text-xs font-medium text-zinc-700 group-hover:text-zinc-950 text-center">
                                    Arrastra una imagen aquí o{' '}
                                    <span className="text-zinc-950 underline underline-offset-2">
                                        explora archivos
                                    </span>
                                </span>
                                <span className="text-[11px] text-zinc-600 mt-1">
                                    JPG, PNG o WEBP hasta 2 MB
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
                            <p className="text-[#c4242a] text-xs mt-1">
                                {form.formState.errors.imagen.message as string}
                            </p>
                        )}
                    </div>

                    {/* Activo Switch */}
                    <div className="pt-1">
                        <Controller
                            control={form.control}
                            name="activo"
                            render={({ field: { onChange, value } }) => (
                                <div className="flex items-center justify-between gap-4 p-3.5 rounded-lg bg-zinc-50 border border-zinc-200">
                                    <div className="flex flex-col gap-0.5">
                                        <span className="text-xs font-medium text-zinc-900">
                                            Estado operativo
                                        </span>
                                        <span className="text-xs text-zinc-600">
                                            Habilita este punto de venta para registrar comandas y ventas.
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
                    <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={onCancel}
                        className="h-9 px-3.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center justify-center gap-1.5 h-9 bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-xs px-4 rounded-md cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? (
                            <>
                                <span className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white" />
                                <span>Guardando...</span>
                            </>
                        ) : (
                            <span>{isEditMode ? 'Guardar cambios' : 'Crear punto de venta'}</span>
                        )}
                    </button>
                </ModalFooter>
            </form>
        </>
    );
};

const ModalNewLugarForm = ({
    isOpen,
    onOpenChange,
    onClose,
    lugar,
    sessionKey,
}: ModalNewLugarFormProps) => {
    const router = useRouter();

    const { execute, status } = useAction(crearLugarAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: "Operación exitosa",
                        description: data.msg,
                        color: "success",
                    });
                    onClose();
                    router.refresh();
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

    const isSubmitting = status === 'executing';

    return (
        <>
            {isSubmitting && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/35">
                    <div
                        className="flex flex-col items-center gap-3 p-6 rounded-lg bg-white border border-zinc-200 shadow-lg" // taste-skill-ignore
                    >
                        <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-zinc-900" />
                        <span className="text-xs font-medium text-zinc-700">
                            Guardando información...
                        </span>
                    </div>
                </div>
            )}

            <Modal
                isDismissable={!isSubmitting}
                backdrop="opaque"
                isOpen={isOpen}
                placement="center"
                size="lg"
                onOpenChange={onOpenChange}
                data-ui="modal"
                classNames={{
                    backdrop: "bg-zinc-950/40",
                    base: "light-form bg-white border border-zinc-200 text-zinc-950 shadow-lg rounded-lg", // taste-skill-ignore
                    header: "border-b border-zinc-200 px-6 py-4",
                    body: "px-6 py-5 space-y-4",
                    footer: "border-t border-zinc-200 px-6 py-3.5 bg-zinc-50",
                    closeButton: "hover:bg-zinc-100 text-zinc-500 hover:text-zinc-950",
                }}
            >
                <ModalContent>
                    {(modalClose) => (
                        <LugarFormContent
                            key={`${lugar?.id ?? 'new'}-${sessionKey}`}
                            lugar={lugar}
                            isSubmitting={isSubmitting}
                            onSubmitData={(data) => execute(data)}
                            onCancel={modalClose}
                        />
                    )}
                </ModalContent>
            </Modal>
        </>
    );
};

export default ModalNewLugarForm;

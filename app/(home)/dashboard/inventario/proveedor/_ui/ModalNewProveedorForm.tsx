'use client';

import z from "zod";
import {
    DocumentTextIcon,
    BuildingStorefrontIcon,
    IdentificationIcon,
    PhoneIcon,
    MapPinIcon,
    BriefcaseIcon,
    EnvelopeIcon,
    UserPlusIcon,
    PencilSquareIcon,
} from "@heroicons/react/24/outline";
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Input,
    addToast,
    Select,
    SelectItem,
} from "@heroui/react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import { nuevoProveedorSchema } from "@/types/crear-provedor-schema";
import { TipoDocumento } from "@/interfaces";
import { agregarProveedorAction } from "@/server/actions/inventario/agregar-proveedor-action";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getProveedorAction } from "@/server/actions/inventario/get-proveedor-action";
import { motion, AnimatePresence } from "framer-motion";

interface IProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    tipoDocumentos: TipoDocumento[];
}

const ModalNewProveedorForm = ({ isOpen, onOpenChange, tipoDocumentos }: IProps) => {
    const [chargetProduct, setChargetProduct] = useState(false);

    const params = useSearchParams();
    const editMode = params.get('id');
    const router = useRouter();

    const form = useForm<z.infer<typeof nuevoProveedorSchema>>({
        mode: "all",
        resolver: zodResolver(nuevoProveedorSchema),
        defaultValues: {
            id: "",
            nombre: "",
            direccion: "",
            numeroDocumento: "",
            telefono: "",
            email: "",
            tipoDocumentoId: "",
            razonSocial: "",
        }
    });

    const { execute, status } = useAction(agregarProveedorAction, {
        onSuccess: () => {
            addToast({
                title: editMode ? "Proveedor actualizado" : "Proveedor registrado",
                description: editMode ? "Los datos del proveedor fueron modificados con éxito" : "Nuevo proveedor registrado en el catálogo exitosamente",
                color: "success",
            });
            form.reset();
            onOpenChange(false);
            if (editMode) {
                router.replace('/dashboard/inventario/proveedor');
            }
        },
        onError: () => {
            addToast({
                title: "Error de registro",
                description: "No se pudo procesar el proveedor. Revise los datos ingresados.",
                color: "danger",
            });
        }
    });

    useEffect(() => {
        let isCancelled = false;
        if (editMode && isOpen) {
            getProveedorAction(editMode).then(({ ok, data: proveedor, msg }) => {
                if (isCancelled) return;
                setChargetProduct(false);
                if (!ok) {
                    addToast({
                        title: "Error",
                        description: msg,
                        color: "danger",
                    });
                    router.push('/dashboard/inventario/proveedor');
                    return;
                }
                if (proveedor) {
                    form.reset({
                        nombre: proveedor.nombre,
                        direccion: proveedor.direccion ?? '',
                        numeroDocumento: proveedor.numeroDocumento ?? '',
                        tipoDocumentoId: proveedor.tipoDocumentoId ?? '',
                        telefono: proveedor.telefono ?? '',
                        email: proveedor.email ?? '',
                        razonSocial: proveedor.razonSocial ?? '',
                        id: editMode,
                    });
                }
            });
        } else if (!editMode && isOpen) {
            form.reset({
                id: "",
                nombre: "",
                direccion: "",
                numeroDocumento: "",
                telefono: "",
                email: "",
                tipoDocumentoId: "",
                razonSocial: "",
            });
        }

        return () => {
            isCancelled = true;
        };
    }, [editMode, isOpen, form, router]);

    const handleClose = () => {
        form.reset();
        onOpenChange(false);
        if (editMode) {
            router.replace('/dashboard/inventario/proveedor');
        }
    };

    const onSubmit = (data: z.infer<typeof nuevoProveedorSchema>) => {
        execute(data);
    };

    const isLoading = status === 'executing' || chargetProduct;

    return (
        <>
            <AnimatePresence>
                {isLoading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-xs h-dvh w-dvw"
                    >
                        <div className="flex flex-col items-center gap-3">
                            <div className="h-10 w-10 animate-spin rounded-full border-2 border-stone-700 border-t-stone-200" />
                            <p className="text-xs font-medium tracking-wide text-stone-300">
                                {editMode ? "Actualizando proveedor..." : "Registrando proveedor..."}
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <Modal
                isDismissable={false}
                backdrop="blur"
                isOpen={isOpen}
                placement="center"
                onOpenChange={(open) => {
                    if (!open) handleClose();
                    else onOpenChange(open);
                }}
                classNames={{
                    backdrop: "bg-black/80 backdrop-blur-xs",
                    base: "bg-stone-950 border border-stone-800 text-stone-100 shadow-2xl rounded-2xl max-w-2xl mx-4 my-auto overflow-hidden",
                    header: "border-b border-stone-800/80 p-5 sm:p-6 flex items-center gap-3.5 bg-stone-950",
                    body: "p-5 sm:p-6 bg-stone-950",
                    footer: "border-t border-stone-800/80 p-4 sm:p-5 flex items-center justify-end gap-3 bg-stone-950",
                    closeButton: "text-stone-400 hover:text-stone-100 hover:bg-stone-800 rounded-lg p-1.5 transition-colors cursor-pointer"
                }}
            >
                <ModalContent>
                    {() => (
                        <>
                            <ModalHeader>
                                <div className="p-2 rounded-lg bg-stone-900 border border-stone-800 text-stone-200 shrink-0">
                                    {editMode ? (
                                        <PencilSquareIcon className="w-5 h-5" />
                                    ) : (
                                        <UserPlusIcon className="w-5 h-5" />
                                    )}
                                </div>
                                <div className="min-w-0">
                                    <h2 className="text-base sm:text-lg font-bold text-stone-100 tracking-tight">
                                        {editMode ? "Editar proveedor" : "Registrar nuevo proveedor"}
                                    </h2>
                                    <p className="text-xs text-stone-400 font-normal mt-0.5">
                                        Complete la información comercial y tributaria para el catálogo de compras.
                                    </p>
                                </div>
                            </ModalHeader>

                            <form onSubmit={form.handleSubmit(onSubmit)}>
                                <ModalBody className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {/* Nombre Comercial */}
                                        <div className="sm:col-span-2 space-y-1">
                                            <Controller
                                                control={form.control}
                                                name="nombre"
                                                render={({ field: { onChange, value } }) => (
                                                    <Input
                                                        className="w-full"
                                                        type="text"
                                                        name="nombre"
                                                        value={value}
                                                        onChange={onChange}
                                                        label="Nombre comercial / Proveedor"
                                                        placeholder="Ej: Distribuidora Central S.A.C."
                                                        variant="bordered"
                                                        labelPlacement="outside"
                                                        startContent={<BuildingStorefrontIcon className="w-4 h-4 text-stone-500 shrink-0" />}
                                                        classNames={{
                                                            label: "text-xs font-semibold text-stone-300",
                                                            inputWrapper: "bg-stone-900 border-stone-800 hover:border-stone-700 group-data-[focus=true]:border-stone-500 rounded-lg h-10",
                                                            input: "text-stone-100 placeholder:text-stone-500 text-xs",
                                                        }}
                                                    />
                                                )}
                                            />
                                            {form.formState.errors.nombre && (
                                                <p className="text-rose-400 text-xs font-medium pl-1">
                                                    {form.formState.errors.nombre.message}
                                                </p>
                                            )}
                                        </div>

                                        {/* Tipo de Documento */}
                                        <div className="space-y-1">
                                            <Controller
                                                control={form.control}
                                                name="tipoDocumentoId"
                                                render={({ field: { onChange, value } }) => (
                                                    <Select
                                                        disableAnimation
                                                        items={tipoDocumentos || []}
                                                        variant="bordered"
                                                        className="w-full"
                                                        label="Tipo de documento"
                                                        placeholder="Seleccione tipo"
                                                        labelPlacement="outside"
                                                        startContent={<DocumentTextIcon className="w-4 h-4 text-stone-500 shrink-0" />}
                                                        selectedKeys={value ? [value] : []}
                                                        onSelectionChange={(keys) => {
                                                            const selected = Array.from(keys)[0];
                                                            onChange(selected ? String(selected) : "");
                                                        }}
                                                        popoverProps={{
                                                            disableAnimation: true,
                                                            shouldBlockScroll: false,
                                                        }}
                                                        renderValue={(items) => {
                                                            return items.map((item) => (
                                                                <span key={item.key} className="text-stone-100 text-xs font-medium">
                                                                    {item.textValue}
                                                                </span>
                                                            ));
                                                        }}
                                                        classNames={{
                                                            label: "text-xs font-semibold text-stone-300",
                                                            trigger: "bg-stone-900 border-stone-800 hover:border-stone-700 group-data-[focus=true]:border-stone-500 rounded-lg h-10 text-stone-100 text-xs",
                                                            popoverContent: "bg-stone-950 border border-stone-800 text-stone-100",
                                                            value: "text-xs font-medium text-stone-400 group-data-[has-value=true]:!text-stone-100",
                                                            selectorIcon: "text-stone-400",
                                                        }}
                                                    >
                                                        {(doc) => (
                                                            <SelectItem key={doc.id} textValue={doc.nombre} className="text-stone-200 data-[hover=true]:bg-stone-900 text-xs">
                                                                {doc.nombre}
                                                            </SelectItem>
                                                        )}
                                                    </Select>
                                                )}
                                            />
                                            {form.formState.errors.tipoDocumentoId && (
                                                <p className="text-rose-400 text-xs font-medium pl-1">
                                                    {form.formState.errors.tipoDocumentoId.message}
                                                </p>
                                            )}
                                        </div>

                                        {/* Número de Documento */}
                                        <div className="space-y-1">
                                            <Controller
                                                control={form.control}
                                                name="numeroDocumento"
                                                render={({ field: { onChange, value } }) => (
                                                    <Input
                                                        value={value}
                                                        onChange={onChange}
                                                        name="numeroDocumento"
                                                        className="w-full"
                                                        label="Número de documento / RUC"
                                                        placeholder="Ej: 20601234567"
                                                        type="text"
                                                        variant="bordered"
                                                        labelPlacement="outside"
                                                        startContent={<IdentificationIcon className="w-4 h-4 text-stone-500 shrink-0" />}
                                                        classNames={{
                                                            label: "text-xs font-semibold text-stone-300",
                                                            inputWrapper: "bg-stone-900 border-stone-800 hover:border-stone-700 group-data-[focus=true]:border-stone-500 rounded-lg h-10",
                                                            input: "text-stone-100 placeholder:text-stone-500 text-xs font-mono",
                                                        }}
                                                    />
                                                )}
                                            />
                                            {form.formState.errors.numeroDocumento && (
                                                <p className="text-rose-400 text-xs font-medium pl-1">
                                                    {form.formState.errors.numeroDocumento.message}
                                                </p>
                                            )}
                                        </div>

                                        {/* Razón Social */}
                                        <div className="sm:col-span-2 space-y-1">
                                            <Controller
                                                control={form.control}
                                                name="razonSocial"
                                                render={({ field: { onChange, value } }) => (
                                                    <Input
                                                        value={value}
                                                        onChange={onChange}
                                                        name="razonSocial"
                                                        className="w-full"
                                                        label="Razón social (opcional)"
                                                        placeholder="Ej: Distribuidora Central de Alimentos y Bebidas S.A.C."
                                                        type="text"
                                                        variant="bordered"
                                                        labelPlacement="outside"
                                                        startContent={<BriefcaseIcon className="w-4 h-4 text-stone-500 shrink-0" />}
                                                        classNames={{
                                                            label: "text-xs font-semibold text-stone-300",
                                                            inputWrapper: "bg-stone-900 border-stone-800 hover:border-stone-700 group-data-[focus=true]:border-stone-500 rounded-lg h-10",
                                                            input: "text-stone-100 placeholder:text-stone-500 text-xs",
                                                        }}
                                                    />
                                                )}
                                            />
                                        </div>

                                        {/* Teléfono */}
                                        <div className="space-y-1">
                                            <Controller
                                                control={form.control}
                                                name="telefono"
                                                render={({ field: { onChange, value } }) => (
                                                    <Input
                                                        value={value}
                                                        onChange={onChange}
                                                        name="telefono"
                                                        className="w-full"
                                                        label="Teléfono de contacto"
                                                        placeholder="Ej: +51 987654321"
                                                        type="text"
                                                        variant="bordered"
                                                        labelPlacement="outside"
                                                        startContent={<PhoneIcon className="w-4 h-4 text-stone-500 shrink-0" />}
                                                        classNames={{
                                                            label: "text-xs font-semibold text-stone-300",
                                                            inputWrapper: "bg-stone-900 border-stone-800 hover:border-stone-700 group-data-[focus=true]:border-stone-500 rounded-lg h-10",
                                                            input: "text-stone-100 placeholder:text-stone-500 text-xs font-mono",
                                                        }}
                                                    />
                                                )}
                                            />
                                        </div>

                                        {/* Email */}
                                        <div className="space-y-1">
                                            <Controller
                                                control={form.control}
                                                name="email"
                                                render={({ field: { onChange, value } }) => (
                                                    <Input
                                                        value={value}
                                                        onChange={onChange}
                                                        name="email"
                                                        className="w-full"
                                                        label="Correo electrónico"
                                                        placeholder="ventas@proveedor.com"
                                                        type="email"
                                                        variant="bordered"
                                                        labelPlacement="outside"
                                                        startContent={<EnvelopeIcon className="w-4 h-4 text-stone-500 shrink-0" />}
                                                        classNames={{
                                                            label: "text-xs font-semibold text-stone-300",
                                                            inputWrapper: "bg-stone-900 border-stone-800 hover:border-stone-700 group-data-[focus=true]:border-stone-500 rounded-lg h-10",
                                                            input: "text-stone-100 placeholder:text-stone-500 text-xs",
                                                        }}
                                                    />
                                                )}
                                            />
                                        </div>

                                        {/* Dirección */}
                                        <div className="sm:col-span-2 space-y-1">
                                            <Controller
                                                control={form.control}
                                                name="direccion"
                                                render={({ field: { onChange, value } }) => (
                                                    <Input
                                                        value={value}
                                                        onChange={onChange}
                                                        name="direccion"
                                                        className="w-full"
                                                        label="Dirección fiscal / Almacén"
                                                        placeholder="Ej: Av. Industrial 450, Lima"
                                                        type="text"
                                                        variant="bordered"
                                                        labelPlacement="outside"
                                                        startContent={<MapPinIcon className="w-4 h-4 text-stone-500 shrink-0" />}
                                                        classNames={{
                                                            label: "text-xs font-semibold text-stone-300",
                                                            inputWrapper: "bg-stone-900 border-stone-800 hover:border-stone-700 group-data-[focus=true]:border-stone-500 rounded-lg h-10",
                                                            input: "text-stone-100 placeholder:text-stone-500 text-xs",
                                                        }}
                                                    />
                                                )}
                                            />
                                        </div>
                                    </div>
                                </ModalBody>

                                <ModalFooter>
                                    <button
                                        type="button"
                                        onClick={handleClose}
                                        className="inline-flex justify-center items-center h-9 px-4 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isLoading}
                                        className="inline-flex justify-center items-center h-9 px-4 rounded-lg bg-stone-100 hover:bg-white text-stone-950 text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                                    >
                                        <span>{editMode ? "Actualizar proveedor" : "Guardar proveedor"}</span>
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

export default ModalNewProveedorForm;

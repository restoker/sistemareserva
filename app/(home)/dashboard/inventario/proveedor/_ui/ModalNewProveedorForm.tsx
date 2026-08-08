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
    SparklesIcon,
    UserPlusIcon,
    PencilSquareIcon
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
                title: editMode ? "Proveedor actualizado" : "Proveedor agregado",
                description: editMode ? "Proveedor modificado correctamente" : "Nuevo proveedor registrado exitosamente",
                color: "success",
            });
            form.reset();
            onOpenChange(false);
        },
        onError: () => {
            addToast({
                title: "Error de registro",
                description: "Error al procesar el proveedor, revise los datos o su conexión",
                color: "danger",
            });
        }
    });

    const checkProduct = async () => {
        if (editMode) {
            setChargetProduct(true);
            const { ok, data: proveedor, msg } = await getProveedorAction(editMode);
            setChargetProduct(false);
            if (!ok) {
                addToast({
                    title: "Error",
                    description: msg,
                    color: "danger",
                });
                router.push('/dashboard/products');
                return;
            }
            if (proveedor) {
                form.setValue('nombre', proveedor.nombre);
                form.setValue('direccion', proveedor.direccion ?? '');
                form.setValue('numeroDocumento', proveedor.numeroDocumento ?? '');
                form.setValue('tipoDocumentoId', proveedor.tipoDocumentoId ?? '');
                form.setValue('telefono', proveedor.telefono ?? '');
                form.setValue('email', proveedor.email ?? '');
                form.setValue('razonSocial', proveedor.razonSocial ?? '');
                form.setValue('id', editMode);
            }
        }
    };

    useEffect(() => {
        if (!editMode) return;
        if (editMode) {
            checkProduct();
        }
    }, [editMode]);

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
                        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-xl h-dvh w-dvw"
                    >
                        <div className="relative flex items-center justify-center">
                            <div className="animate-spin rounded-full h-24 w-24 border-4 border-lime-500/20 border-t-lime-400" />
                            <SparklesIcon className="w-8 h-8 text-lime-400 absolute animate-pulse" />
                        </div>
                        <p className="mt-6 text-sm font-semibold tracking-widest text-lime-400 uppercase">
                            Guardando proveedor...
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>

            <Modal
                isDismissable={false}
                backdrop="blur"
                isOpen={isOpen}
                placement="center"
                onOpenChange={onOpenChange}
                classNames={{
                    backdrop: "bg-zinc-950/80 backdrop-blur-xl",
                    base: "bg-zinc-900 border border-zinc-800 text-zinc-100 shadow-2xl rounded-3xl max-w-2xl mx-4 my-auto overflow-hidden",
                    header: "border-b border-zinc-800/80 p-6 flex items-center gap-3 bg-zinc-900/90",
                    body: "p-6 bg-zinc-900/60",
                    footer: "border-t border-zinc-800/80 p-6 flex items-center justify-end gap-3 bg-zinc-900/90",
                    closeButton: "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-xl p-2 transition-colors cursor-pointer"
                }}
            >
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader>
                                <div className="p-2.5 rounded-2xl bg-lime-500/10 border border-lime-500/20 text-lime-400">
                                    {editMode ? (
                                        <PencilSquareIcon className="w-6 h-6" />
                                    ) : (
                                        <UserPlusIcon className="w-6 h-6" />
                                    )}
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-zinc-100">
                                        {editMode ? "Editar Proveedor" : "Registrar Nuevo Proveedor"}
                                    </h2>
                                    <p className="text-xs text-zinc-400 font-normal">
                                        Complete la información comercial y de contacto del proveedor.
                                    </p>
                                </div>
                            </ModalHeader>

                            <form onSubmit={form.handleSubmit(onSubmit)}>
                                <ModalBody className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {/* Nombre Commercial */}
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
                                                        label="Nombre Comercial / Proveedor"
                                                        placeholder="Ej: Distribuidora Central S.A.C."
                                                        variant="bordered"
                                                        labelPlacement="outside"
                                                        startContent={<BuildingStorefrontIcon className="w-4 h-4 text-zinc-500 shrink-0" />}
                                                        classNames={{
                                                            label: "text-xs font-semibold uppercase tracking-wider text-zinc-300",
                                                            inputWrapper: "bg-zinc-950/80 border-zinc-800 group-data-[focus=true]:border-lime-500 rounded-xl h-11",
                                                            input: "text-zinc-100 placeholder:text-zinc-400 text-sm",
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
                                                        variant="bordered"
                                                        className="w-full"
                                                        label="Tipo de Documento"
                                                        placeholder="Seleccione tipo"
                                                        labelPlacement="outside"
                                                        startContent={<DocumentTextIcon className="w-4 h-4 text-zinc-500 shrink-0" />}
                                                        selectedKeys={value ? [value] : []}
                                                        onChange={(e) => onChange(e.target.value)}
                                                        classNames={{
                                                            label: "text-xs font-semibold uppercase tracking-wider text-zinc-300",
                                                            trigger: "bg-zinc-950/80 border-zinc-800 group-data-[focus=true]:border-lime-500 rounded-xl h-11 text-zinc-100",
                                                            popoverContent: "bg-zinc-900 border border-zinc-800 text-zinc-100",
                                                            value: "text-zinc-100 text-sm",
                                                        }}
                                                    >
                                                        {tipoDocumentos.map((doc) => (
                                                            <SelectItem key={doc.id} textValue={doc.nombre} className="text-zinc-100 data-[hover=true]:bg-zinc-800">
                                                                {doc.nombre}
                                                            </SelectItem>
                                                        ))}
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
                                                        label="Número de Documento"
                                                        placeholder="Ej: 20601234567"
                                                        type="text"
                                                        variant="bordered"
                                                        labelPlacement="outside"
                                                        startContent={<IdentificationIcon className="w-4 h-4 text-zinc-500 shrink-0" />}
                                                        classNames={{
                                                            label: "text-xs font-semibold uppercase tracking-wider text-zinc-300",
                                                            inputWrapper: "bg-zinc-950/80 border-zinc-800 group-data-[focus=true]:border-lime-500 rounded-xl h-11",
                                                            input: "text-zinc-100 placeholder:text-zinc-400 text-sm",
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
                                                        label="Razón Social (Opcional)"
                                                        placeholder="Ej: Distribuidora Central de Alimentos y Bebidas S.A.C."
                                                        type="text"
                                                        variant="bordered"
                                                        labelPlacement="outside"
                                                        startContent={<BriefcaseIcon className="w-4 h-4 text-zinc-500 shrink-0" />}
                                                        classNames={{
                                                            label: "text-xs font-semibold uppercase tracking-wider text-zinc-300",
                                                            inputWrapper: "bg-zinc-950/80 border-zinc-800 group-data-[focus=true]:border-lime-500 rounded-xl h-11",
                                                            input: "text-zinc-100 placeholder:text-zinc-400 text-sm",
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
                                                        label="Teléfono de Contacto"
                                                        placeholder="Ej: +51 987654321"
                                                        type="text"
                                                        variant="bordered"
                                                        labelPlacement="outside"
                                                        startContent={<PhoneIcon className="w-4 h-4 text-zinc-500 shrink-0" />}
                                                        classNames={{
                                                            label: "text-xs font-semibold uppercase tracking-wider text-zinc-300",
                                                            inputWrapper: "bg-zinc-950/80 border-zinc-800 group-data-[focus=true]:border-lime-500 rounded-xl h-11",
                                                            input: "text-zinc-100 placeholder:text-zinc-400 text-sm",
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
                                                        label="Correo Electrónico"
                                                        placeholder="ventas@proveedor.com"
                                                        type="email"
                                                        variant="bordered"
                                                        labelPlacement="outside"
                                                        startContent={<EnvelopeIcon className="w-4 h-4 text-zinc-500 shrink-0" />}
                                                        classNames={{
                                                            label: "text-xs font-semibold uppercase tracking-wider text-zinc-300",
                                                            inputWrapper: "bg-zinc-950/80 border-zinc-800 group-data-[focus=true]:border-lime-500 rounded-xl h-11",
                                                            input: "text-zinc-100 placeholder:text-zinc-400 text-sm",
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
                                                        label="Dirección Fiscal / Almacén"
                                                        placeholder="Ej: Av. Industrial 450, Lima"
                                                        type="text"
                                                        variant="bordered"
                                                        labelPlacement="outside"
                                                        startContent={<MapPinIcon className="w-4 h-4 text-zinc-500 shrink-0" />}
                                                        classNames={{
                                                            label: "text-xs font-semibold uppercase tracking-wider text-zinc-300",
                                                            inputWrapper: "bg-zinc-950/80 border-zinc-800 group-data-[focus=true]:border-lime-500 rounded-xl h-11",
                                                            input: "text-zinc-100 placeholder:text-zinc-400 text-sm",
                                                        }}
                                                    />
                                                )}
                                            />
                                        </div>
                                    </div>
                                </ModalBody>

                                <ModalFooter>
                                    <Button
                                        className="bg-zinc-800 text-zinc-300 hover:bg-zinc-700 rounded-xl text-xs font-semibold px-4 cursor-pointer"
                                        variant="flat"
                                        onPress={onClose}
                                    >
                                        Cancelar
                                    </Button>
                                    <button
                                        type="submit"
                                        disabled={isLoading}
                                        className="bg-linear-to-r from-lime-500 to-lime-400 text-zinc-950 text-xs font-bold px-5 py-2.5 rounded-xl hover:from-lime-400 hover:to-lime-300 transition-all shadow-lg shadow-lime-500/20 cursor-pointer disabled:opacity-50 flex items-center gap-2"
                                    >
                                        <SparklesIcon className="w-4 h-4 text-zinc-950" />
                                        <span>{editMode ? "Actualizar Proveedor" : "Guardar Proveedor"}</span>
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
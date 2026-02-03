'use client';

import z from "zod";
import { ClipboardDocumentCheckIcon, DocumentIcon } from "@heroicons/react/24/outline";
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
// import { useRouter } from "next/navigation";

const ModalNewProveedorForm = ({ isOpen, onOpenChange, tipoDocumentos }: { isOpen: boolean; onOpenChange: (isOpen: boolean) => void, tipoDocumentos: TipoDocumento[] }) => {
    const [chargetProduct, setChargetProduct] = useState(false);

    const params = useSearchParams();
    const editMode = params.get('id');
    const router = useRouter()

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
                title: "Proveedor agregado",
                description: "Proveedor agregado correctamente",
                color: "success",
            });
            form.reset();
            // onOpenChange(false);
        },
        onError: () => {
            addToast({
                title: "Error",
                description: "Error al agregar el proveedor, revise su conexión a internet",
                color: "danger",
            });
        }
    })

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
    }

    useEffect(() => {
        if (!editMode) return;
        if (editMode) {
            checkProduct();
        }
    }, [editMode]);

    const onSubmit = (data: z.infer<typeof nuevoProveedorSchema>) => {
        // console.log(data);
        execute(data)
    };

    return (
        <>
            {
                status === 'executing' || chargetProduct
                    ?
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-md h-dvh w-dvw">
                        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
                    </div>
                    :
                    null
            }
            <Modal isDismissable={false} backdrop="blur" isOpen={isOpen} placement="top-center" onOpenChange={onOpenChange}>
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1">Agregar proveedor</ModalHeader>
                            <form onSubmit={form.handleSubmit(onSubmit)}>
                                <ModalBody>

                                    <Controller
                                        control={form.control}
                                        name="nombre"
                                        render={({ field: { onChange, value } }) => {
                                            return (
                                                <Input
                                                    className="w-full"
                                                    type="text"
                                                    name="nombre"
                                                    value={value}
                                                    onChange={onChange}
                                                    endContent={
                                                        <ClipboardDocumentCheckIcon className="text-2xl text-default-400 pointer-events-none shrink-0 size-8" />
                                                    }
                                                    label="Nombre"
                                                    placeholder="Nombre del proveedor"
                                                    variant="bordered"
                                                />
                                            )
                                        }}
                                    />
                                    {form.formState.errors.nombre && (
                                        <p className="text-red-500 text-xs mt-1">
                                            {form.formState.errors.nombre.message}
                                        </p>
                                    )}

                                    <Controller
                                        control={form.control}
                                        name="tipoDocumentoId"
                                        render={({ field: { onChange, value } }) => {
                                            return (
                                                <Select
                                                    className="w-full border-2 rounded-2xl border-zinc-900/5"
                                                    label="Tipo de documento"
                                                    placeholder="Seleccione un tipo de documento"
                                                    startContent={<DocumentIcon className="size-5" />}
                                                    onChange={(e) => {
                                                        onChange(e.target.value)
                                                    }}
                                                    value={value}
                                                >
                                                    {tipoDocumentos.map((doc) => (
                                                        <SelectItem key={doc.id}>{doc.nombre}</SelectItem>
                                                    ))}
                                                </Select>
                                            );
                                        }}
                                    />
                                    {/* {form.formState.errors.tipoDocumentoId && (
                                        <p className="text-red-500 text-xs mt-1">
                                            {form.formState.errors.tipoDocumentoId.message}
                                        </p>
                                    )} */}

                                    <Controller
                                        control={form.control}
                                        name="numeroDocumento"
                                        render={({ field: { onChange, value } }) => {
                                            return (
                                                <Input
                                                    value={value}
                                                    onChange={onChange}
                                                    name="numeroDocumento"
                                                    isClearable
                                                    className="w-full"
                                                    label="Numero de documento"
                                                    placeholder="Numero de documento"
                                                    type="text"
                                                    variant="bordered"
                                                />
                                            )
                                        }}
                                    />

                                    <Controller
                                        control={form.control}
                                        name="telefono"
                                        render={({ field: { onChange, value } }) => {
                                            return (
                                                <Input
                                                    value={value}
                                                    onChange={onChange}
                                                    name="telefono"
                                                    isClearable
                                                    className="w-full"
                                                    label="Número de teléfono"
                                                    placeholder="Número de teléfono"
                                                    type="text"
                                                    variant="bordered"
                                                />
                                            )
                                        }}
                                    />

                                    <Controller
                                        control={form.control}
                                        name="direccion"
                                        render={({ field: { onChange, value } }) => {
                                            return (
                                                <Input
                                                    value={value}
                                                    onChange={onChange}
                                                    name="direccion"
                                                    isClearable
                                                    className="w-full"
                                                    label="Dirección"
                                                    placeholder="Dirección"
                                                    type="text"
                                                    variant="bordered"
                                                />
                                            )
                                        }}
                                    />

                                    <Controller
                                        control={form.control}
                                        name="razonSocial"
                                        render={({ field: { onChange, value } }) => {
                                            return (
                                                <Input
                                                    value={value}
                                                    onChange={onChange}
                                                    name="razonSocial"
                                                    isClearable
                                                    className="w-full"
                                                    label="Razon Social"
                                                    placeholder="Razon Social"
                                                    type="text"
                                                    variant="bordered"
                                                />
                                            )
                                        }}
                                    />

                                    <Controller
                                        control={form.control}
                                        name="email"
                                        render={({ field: { onChange, value } }) => {
                                            return (
                                                <Input
                                                    value={value}
                                                    onChange={onChange}
                                                    name="email"
                                                    isClearable
                                                    className="w-full"
                                                    label="Email"
                                                    placeholder="Enter your email"
                                                    type="email"
                                                    variant="bordered"
                                                />
                                            )
                                        }}
                                    />


                                </ModalBody>
                                <ModalFooter>
                                    <Button className="bg-red-400 text-white" variant="flat" onPress={onClose}>
                                        Cancelar
                                    </Button>
                                    <button
                                        type="submit"
                                        className="bg-lime-400 text-zinc-950 px-4 py-2 rounded-lg cursor-pointer hover:bg-lime-500 transition-colors"
                                    >
                                        Crear proveedor
                                    </button>
                                </ModalFooter>
                            </form>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </>
    )
}

export default ModalNewProveedorForm
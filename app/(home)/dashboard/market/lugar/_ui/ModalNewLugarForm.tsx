'use client';

import z from "zod";
import { agregarCategoriaSchema } from "@/types/agregar-categoria-schema";
import { ClipboardDocumentCheckIcon } from "@heroicons/react/24/outline";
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
// import { agregarCategoriaProductAction } from "@/server/actions/productos/agregar-categoria-action";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
// import { getCategoriaAction } from "@/server/actions/productos/get-categoria-action";
import { crearLugarAction } from "@/server/actions/lugarventa/crear-lugar-action";
import { getLugarAction } from "@/server/actions/lugarventa/get-lugar-action";
// import { useRouter } from "next/navigation";

const ModalNewLugarForm = ({ isOpen, onOpenChange, onClose }: { isOpen: boolean; onOpenChange: (isOpen: boolean) => void; onClose: () => void }) => {
    // const router = useRouter()
    const [loading, setLoading] = useState(false);
    const searchParams = useSearchParams();
    const editMode = searchParams.get('id');
    const router = useRouter();

    const form = useForm<z.infer<typeof agregarCategoriaSchema>>({
        mode: "all",
        resolver: zodResolver(agregarCategoriaSchema),
        defaultValues: {
            nombre: "",
            id: '',
        }
    });

    const { execute, status } = useAction(crearLugarAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: "Success",
                        description: data.msg,
                        color: "success",
                    });
                    form.reset();
                    onClose();
                    if (editMode) router.push('/dashboard/market/lugar');
                }
                else {
                    addToast({
                        title: "Error",
                        description: data.msg,
                        color: "danger",
                    });
                }
            }
            // router.refresh();
        },
        onError: () => {
            addToast({
                title: "Error",
                description: "Error al agregar el lugar de venta",
                color: "danger",
            });
        }
    })

    const checkCategoria = async () => {
        if (editMode) {
            setLoading(true);
            const { ok, data: categoria, msg } = await getLugarAction(editMode);
            // console.log(habitacion);
            setLoading(false);
            if (!ok) {
                addToast({
                    title: 'Error',
                    description: msg,
                    timeout: 2000,
                    shouldShowTimeoutProgress: true,
                    variant: 'bordered',
                    color: 'danger',
                });
                router.push('/dashboard/habitacion');
                return;
            }

            if (categoria) {
                form.setValue('nombre', categoria.nombre);
                form.setValue('activo', categoria.activo!);
                form.setValue('id', editMode);
                // setGroupSelected(habitacion.amenities);
            }
        }
    }

    useEffect(() => {
        if (!editMode) {
            form.reset();
            return;
        };
        if (editMode) {
            checkCategoria();
        }
    }, [editMode])

    const onSubmit = (data: z.infer<typeof agregarCategoriaSchema>) => {
        execute(data)
    };

    return (
        <>
            {
                status === 'executing' || loading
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
                            <ModalHeader className="flex flex-col gap-1">Agregar lugar de venta</ModalHeader>
                            <form onSubmit={form.handleSubmit(onSubmit)}>
                                <ModalBody>
                                    <Controller
                                        control={form.control}
                                        name="nombre"
                                        render={({ field: { onChange, value } }) => {
                                            return (
                                                <Input
                                                    value={value}
                                                    onChange={onChange}
                                                    endContent={
                                                        <ClipboardDocumentCheckIcon
                                                            className="text-2xl text-default-400 pointer-events-none shrink-0 size-8"
                                                        />
                                                    }
                                                    label="Nombre"
                                                    placeholder="Nombre del lugar de venta"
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
                                        name="activo"
                                        render={({ field: { onChange, value } }) => {
                                            return (
                                                <Switch
                                                    checked={value}
                                                    onChange={onChange}
                                                    defaultSelected
                                                >
                                                    Activo
                                                </Switch>
                                            )
                                        }}
                                    />
                                </ModalBody>
                                <ModalFooter>
                                    <Button color="danger" variant="flat" onPress={() => {
                                        if (editMode) {
                                            form.reset();
                                            router.push('/dashboard/market/lugar');
                                        }
                                        onClose();
                                    }}>
                                        Cancelar
                                    </Button>
                                    <button
                                        type="submit"
                                        className="bg-lime-400 text-zinc-950 px-4 py-2 rounded-lg cursor-pointer hover:bg-lime-500 transition-colors"
                                    >
                                        {editMode ? 'Actualizar' : 'Crear lugar de venta'}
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

export default ModalNewLugarForm
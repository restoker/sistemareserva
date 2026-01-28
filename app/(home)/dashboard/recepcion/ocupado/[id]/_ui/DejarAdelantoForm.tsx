'use client';

import { useState } from "react";
import { adelantoRoomAction } from "@/server/actions/room-ocuped/adelanto-room-action";
import { useAction } from "next-safe-action/hooks";
import { Controller, useForm } from "react-hook-form";
import z from "zod";
import { adelantoFormSchema } from "@/types/adelanto-form-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { addToast, Button, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, NumberInput, useDisclosure } from "@heroui/react";
import { CurrencyDollarIcon } from "@heroicons/react/24/outline";
import { useParams } from "next/navigation";
import { Hospedaje } from "@/interfaces";

const DejarAdelantoForm = ({ isOpen, onOpen, onOpenChange, hospedaje }: { isOpen: boolean; onOpen: () => void; onOpenChange: () => void; hospedaje: Hospedaje }) => {
    // const { isOpen, onOpen, onOpenChange } = useDisclosure();
    // const { id } = useParams<{ id: string }>();
    const [loading, setLoading] = useState(false);
    const form = useForm<z.infer<typeof adelantoFormSchema>>({
        mode: 'onSubmit',
        resolver: zodResolver(adelantoFormSchema),
        defaultValues: {
            id: hospedaje.id,
            cantidad: 0,
        }
    });

    const { execute } = useAction(adelantoRoomAction, {
        onExecute: () => {
            setLoading(true);
        },
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    // TODO: mostrar mensaje de exito
                    addToast({
                        title: "Adelanto registrado",
                        description: data.msg,
                        color: "success",
                    });
                } else {
                    // TODO: mostrar mensaje de error
                    addToast({
                        title: "Error",
                        description: data.msg,
                        color: "danger",
                    });
                }
            }
        },
        onError: (error) => {
            addToast({
                title: "Error",
                description: "No se pudo registrar el adelanto",
                color: "danger",
            });
        },
        onSettled: () => {
            setLoading(false);
        }
    })

    const onSubmit = (data: z.infer<typeof adelantoFormSchema>) => {
        if (!hospedaje.id) return;
        if ((hospedaje.pago - hospedaje.adelanto!) < data.cantidad) {
            addToast({
                title: "Error",
                description: "No se puede registrar un adelanto mayor al pago restante",
                color: "warning",
            });
            return;
        }
        execute(data);
    }

    return (
        <form>
            {loading && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-md h-dvh w-dvw">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
            </div>}
            <Modal isDismissable={false} backdrop="blur" isOpen={isOpen} placement="top-center" onOpenChange={onOpenChange}>
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1">Ingrese el adelanto</ModalHeader>
                            <ModalBody>
                                <div className="flex gap-2">
                                    <label htmlFor="pago">Deuda actual:</label>
                                    {' '}
                                    <input className="font-bold text-lg text-red-400" disabled readOnly id="pago" type="text" value={`${hospedaje.pago - (hospedaje.adelanto!)}`} />
                                </div>
                                <Controller
                                    control={form.control}
                                    name="cantidad"
                                    render={({ field: { onChange, value } }) => (
                                        <NumberInput
                                            value={value}
                                            onValueChange={onChange}
                                            endContent={
                                                <CurrencyDollarIcon className="text-2xl text-default-400 pointer-events-none shrink-0 size-6" />
                                            }
                                            label="Adelanto"
                                            placeholder="Ingrese el adelanto"
                                            variant="bordered"
                                            minValue={1}
                                            isDisabled={false}
                                            isClearable
                                        />
                                    )}
                                />
                                {form.formState.errors.cantidad && (
                                    <p className="text-red-500 text-sm">{form.formState.errors.cantidad.message}</p>
                                )}
                            </ModalBody>
                            <ModalFooter>
                                <Button color="danger" variant="flat" onPress={onClose}>
                                    Cancelar
                                </Button>
                                <Button
                                    type="submit"
                                    color="primary"
                                    onPress={() => {
                                        form.handleSubmit(onSubmit)();
                                    }}
                                >
                                    Agregar adelanto
                                </Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </form>
    )
}

export default DejarAdelantoForm 
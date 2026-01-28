'use client';

import { adelantoRoomAction } from "@/server/actions/room-ocuped/adelanto-room-action";
import { useAction } from "next-safe-action/hooks";
import { Controller, useForm } from "react-hook-form";
import z from "zod";
import { adelantoFormSchema } from "@/types/adelanto-form-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, NumberInput, useDisclosure } from "@heroui/react";
import { CurrencyDollarIcon } from "@heroicons/react/24/outline";
import { useParams } from "next/navigation";

const DejarAdelantoForm = ({ isOpen, onOpen, onOpenChange }: { isOpen: boolean; onOpen: () => void; onOpenChange: () => void }) => {
    // const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const params = useParams()
    console.log(params);
    const form = useForm<z.infer<typeof adelantoFormSchema>>({
        mode: 'onChange',
        resolver: zodResolver(adelantoFormSchema),
        defaultValues: {
            id: '',
            cantidad: 0,
        }
    });

    const { execute } = useAction(adelantoRoomAction, {
        onSuccess: (data) => {
            console.log(data);
        },
        onError: (error) => {
            console.log(error);
        },
    })

    const onSubmit = (data: z.infer<typeof adelantoFormSchema>) => {
        execute(data);
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)}>
            <Modal isDismissable={false} backdrop="blur" isOpen={isOpen} placement="top-center" onOpenChange={onOpenChange}>
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1">Ingrese el adelanto</ModalHeader>
                            <ModalBody>
                                <Controller
                                    control={form.control}
                                    name="cantidad"
                                    render={({ field }) => (
                                        <NumberInput
                                            {...field}
                                            endContent={
                                                <CurrencyDollarIcon className="text-2xl text-default-400 pointer-events-none shrink-0 size-6" />
                                            }
                                            label="Adelanto"
                                            placeholder="Ingrese el adelanto"
                                            variant="bordered"
                                            minValue={1}
                                            isDisabled={false}
                                        />
                                    )}
                                />
                            </ModalBody>
                            <ModalFooter>
                                <Button color="danger" variant="flat" onPress={onClose}>
                                    Cancelar
                                </Button>
                                <Button color="primary" onPress={onClose}>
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
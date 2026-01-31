'use client';

import { ClipboardDocumentCheckIcon } from "@heroicons/react/24/outline";
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Button,
    Input,
} from "@heroui/react";

const ModalNewCategoryForm = ({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (isOpen: boolean) => void }) => {

    return (
        <Modal backdrop="blur" isOpen={isOpen} placement="top-center" onOpenChange={onOpenChange}>
            <ModalContent>
                {(onClose) => (
                    <>
                        <ModalHeader className="flex flex-col gap-1">Agregar categoria</ModalHeader>
                        <ModalBody>
                            <Input
                                endContent={
                                    <ClipboardDocumentCheckIcon className="text-2xl text-default-400 pointer-events-none shrink-0 size-8" />
                                }
                                label="Nombre"
                                placeholder="Nombre de la categoria"
                                variant="bordered"
                            />
                        </ModalBody>
                        <ModalFooter>
                            <Button color="danger" variant="flat" onPress={onClose}>
                                Cancelar
                            </Button>
                            <Button color="primary" onPress={onClose}>
                                Crear categoria
                            </Button>
                        </ModalFooter>
                    </>
                )}
            </ModalContent>
        </Modal>
    )
}

export default ModalNewCategoryForm
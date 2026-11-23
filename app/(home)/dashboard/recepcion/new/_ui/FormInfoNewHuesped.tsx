'use client';

import z from 'zod';
import { TipoDocumento, Pais } from '@/interfaces';
import { newHuespedSchema } from '@/types/new-huesped-schema';
import HuespedFormModal from '../../_ui/HuespedFormModal';

interface FormInfoNewHuespedProps {
    isOpen: boolean;
    onOpen?: () => void;
    onOpenChange: (open: boolean) => void;
    tiposDocumento: TipoDocumento[];
    paises: Pais[];
    append: (data: z.input<typeof newHuespedSchema>) => void;
    roomId?: string;
    token?: string;
    persons?: number;
}

const FormInfoNewHuesped = ({
    isOpen,
    onOpenChange,
    tiposDocumento,
    paises,
    append,
    roomId,
    token,
    persons,
}: FormInfoNewHuespedProps) => {
    return (
        <HuespedFormModal
            theme="light"
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            tiposDocumento={tiposDocumento}
            paises={paises}
            append={append}
            roomId={roomId}
            token={token}
            persons={persons}
            subtitle="Complete los campos para registrar al nuevo huésped en el check-in."
        />
    );
};

export default FormInfoNewHuesped;

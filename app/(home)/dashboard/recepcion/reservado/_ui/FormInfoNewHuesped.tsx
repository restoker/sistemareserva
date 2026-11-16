'use client';

import z from 'zod';
import { TipoDocumento, Pais } from '@/interfaces';
import { newHuespedSchema } from '@/types/new-huesped-schema';
import HuespedFormModal from '../../_ui/HuespedFormModal';

interface FormInfoNewHuespedProps {
    isOpen: boolean;
    onOpen: () => void;
    onOpenChange: (open: boolean) => void;
    tiposDocumento: TipoDocumento[];
    paises: Pais[];
    append: (data: z.input<typeof newHuespedSchema>) => void;
}

const FormInfoNewHuesped = ({
    isOpen,
    onOpenChange,
    tiposDocumento,
    paises,
    append,
}: FormInfoNewHuespedProps) => {
    return (
        <HuespedFormModal
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            tiposDocumento={tiposDocumento}
            paises={paises}
            append={append}
            subtitle="Complete los datos del huésped adicional para incluirlo en la reservación."
        />
    );
};

export default FormInfoNewHuesped;

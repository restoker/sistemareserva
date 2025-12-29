import z from 'zod';
import type { DateRangePickerProps } from '@heroui/react';

export const crearReservaSchema = z.object({
    fechaEntradaSalida: z.custom<DateRangePickerProps>(),
    habitacionId: z.string(),
    tipoDocumentoId: z.string(),
    tipoPagoId: z.string(),
    total: z.number(),
    tipoHuespedEnum: z.enum(['natural', 'empresa']),
    numeroDocumento: z.string(),
    nombreCompleto: z.string(),
    telefono: z.coerce.number().min(9).max(9).refine((value) => {
        const phoneNumber = value.toString();
        if (phoneNumber.length === 9 && phoneNumber.startsWith('9')) {
            return true;
        } else {
            return false;
        }
    }, { message: 'El número de teléfono debe empezar con 9' }),
    adelanto: z.number().min(0),
    email: z.string().optional(),
    direccion: z.string().optional(),
    observation: z.string().optional(),
    agenciaViaje: z.string().optional(),
    horaRecojo: z.string().optional(),
    horaEntrada: z.string().optional(),
});
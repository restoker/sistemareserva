import z from 'zod';
import type { ZonedDateTime } from '@internationalized/date';

export const crearReservaSchema = z.object({
    fechaEntrada: z.custom<ZonedDateTime>(),
    fechaSalida: z.custom<ZonedDateTime>(),
    horaEntrada: z.custom<ZonedDateTime>(),
    horaSalida: z.custom<ZonedDateTime>(),
    habitacionId: z.string(),
    tipoDocumentoId: z.uuid('El tipo de documento es requerido'),
    tipoPagoId: z.uuid('El tipo de pago es requerido'),
    total: z.number(),
    numeroDocumento: z.string().min(8, 'El número de documento debe tener al menos 8 caracteres'),
    nombreCompleto: z.string(),
    precioRecojo: z.number().optional(),
    telefono: z.coerce.number().min(9).max(9).refine((value) => {
        const phoneNumber = value.toString();
        if (phoneNumber.length === 9 && phoneNumber.startsWith('9')) {
            return true;
        } else {
            return false;
        }
    }, { message: 'Ingrese un número de teléfono válido de 9 dígitos que empiece con 9' }),
    adelanto: z.number(),
    email: z.email().optional(),
    direccion: z.string().optional(),
    observation: z.string().optional(),
    agenciaViaje: z.string().optional(),
    horaRecojo: z.string().optional(),
});

export type CrearReservaInput = z.input<typeof crearReservaSchema>;



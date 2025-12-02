import z from 'zod';

export const crearReservaSchema = z.object({
    fechaEntrada: z.string(),
    fechaSalida: z.string(),
    habitacionesId: z.array(z.string()),
    tipoDocumentoId: z.string(),
    tipoPagoId: z.string(),
    total: z.number().optional(),
    adelanto: z.number().optional(),
    tipoHuespedEnum: z.enum(['natural', 'empresa']).default('natural'),
    numeroDocumento: z.string(),
    nombreCompleto: z.string(),
    telefono: z.string(),
    email: z.string(),
    direccion: z.string().optional(),
    pais: z.string(),
    observation: z.string().optional(),
    agenciaViaje: z.string().optional(),
    horaRecojo: z.string().optional(),
    horaEntrada: z.string().optional(),
});
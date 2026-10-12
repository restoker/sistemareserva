import z from "zod";

export const registerTemporalGuestShema = z.object({
    idTipoDocumento: z.string(),
    numeroDocumento: z.string().min(2, 'El número de documento debe tener al menos 2 caracteres'),
    nombre: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
    apellidos: z.string().min(2, 'Los apellidos deben tener al menos 2 caracteres'),
    telefono: z.string().min(2, 'El telefono debe tener al menos 2 caracteres'),
    email: z.string().min(2, 'El email debe tener al menos 2 caracteres'),
    direccion: z.string().min(2, 'La direccion debe tener al menos 2 caracteres'),
    ciudad: z.string(),
    procedencia: z.string(),
    destino: z.string(),
    motivoViaje: z.enum(['turismo', 'negocios', 'otro']),//nuevo
    medioTransporte: z.string(),
    documentoAdjunto: z.string().optional(),
    edad: z.number(),
    tipoHuesped: z.enum(['natural', 'empresa']).default('natural'),
    genero: z.enum(['M', 'F', 'O']),
    firma: z.string(),
    token: z.string(),
    person: z.number(),
    pais: z.string(),
});


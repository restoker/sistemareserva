import z from "zod";

export const newHuespedSchema = z.object({
    tipoHuesped: z.enum(['natural', 'empresa']),
    tipoDocumentoId: z.string(),
    numeroDocumento: z.string().min(3, 'Seleccione un tipo de documento valido'),
    nombreCompleto: z.string().min(6, 'Ingrese un nombre completo valido'),
    edad: z.number().optional(),
    genero: z.string().optional(),
    telefono: z.string(),
    // email: z.union([z.email(), z.literal("")]).optional(),
    email: z.email().or(z.literal('')),
    direccion: z.string().optional(),
    pais: z.string(),
    saldo: z.number().default(0).optional(),
});


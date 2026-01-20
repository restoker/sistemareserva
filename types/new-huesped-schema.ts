import z from "zod";

export const newHuespedSchema = z.object({
    tipoHuesped: z.enum(['natural', 'empresa']),
    tipoDocumentoId: z.string(),
    numeroDocumento: z.string().min(3, 'Seleccione un tipo de documento valido'),
    nombreCompleto: z.string().min(6, 'Ingrese un nombre completo valido'),
    telefono: z.coerce.number(),
    email: z.union([z.email(), z.literal("")]).optional(),
    direccion: z.string().optional(),
    pais: z.string(),
});

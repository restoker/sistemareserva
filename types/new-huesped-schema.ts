import z from "zod";

export const newHuespedSchema = z.object({
    tipoHuesped: z.enum(['natural', 'empresa']),
    tipoDocumentoId: z.string(),
    numeroDocumento: z.string().min(3, 'Seleccione un tipo de documento valido'),
    nombreCompleto: z.string().min(6, 'Ingrese un nombre completo valido'),
    edad: z.number().optional(),
    genero: z.enum(['M', 'F', 'O']).optional(),
    telefono: z.string(),
    // email: z.union([z.email(), z.literal("")]).optional(),
    email: z.email().or(z.literal('')),
    direccion: z.string().optional(),
    pais: z.string(),
    ciudad: z.string().optional(),//nuevo----------------
    procedencia: z.string().optional(),//nuevo----------------
    destino: z.string().optional(),//nuevo----------------
    medioTransporte: z.string().optional(),//nuevo----------------
    motivoViaje: z.enum(['turismo', 'negocios', 'otro']).optional(),//nuevo----------------
    fechaIngresoPais: z.string().optional(),
    saldo: z.number().default(0).optional(),
    documentoAdjunto: z.any().optional(),
    paisResidencia: z.string().optional(),
});

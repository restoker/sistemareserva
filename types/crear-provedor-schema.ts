import z from "zod";

export const nuevoProveedorSchema = z.object({
    id: z.string().optional(),
    nombre: z.string().min(3, 'El nombre debe tener al menos 3 caracteres'),
    numeroDocumento: z.string().optional(),
    tipoDocumentoId: z.string().min(3, 'El tipo de documento es obligatorio'),
    direccion: z.string().optional(),
    razonSocial: z.string().optional(),
    telefono: z.string().optional(),
    email: z.email().or(z.literal('')),
})

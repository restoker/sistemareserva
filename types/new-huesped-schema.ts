import z from "zod";

export const newHuespedSchema = z.object({
    tipoHuesped: z.enum(['natural', 'empresa']),
    tipoDocumentoId: z.string(),
    numeroDocumento: z.string().min(3, 'Seleccione un tipo de documento valido'),
    nombreCompleto: z.string().min(6, 'Ingrese un nombre completo valido'),
    telefono: z.coerce.number().refine((value) => {
        const phoneNumber = value.toString();
        if (phoneNumber.length === 9 && phoneNumber.startsWith('9')) {
            return true;
        } else {
            return false;
        }
    }, { message: 'Ingrese un número de teléfono válido de 9 dígitos que empiece con 9' }),
    email: z.union([z.email(), z.literal("")]).optional(),
    direccion: z.string().optional(),
    pais: z.string(),
})

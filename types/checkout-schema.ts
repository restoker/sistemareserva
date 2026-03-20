import { z } from "zod";

export const checkoutSchema = z.object({
    tipoDocumentoId: z.string(),
    numeroDocumento: z.string(),
    nombreCompleto: z.string(),
    telefono: z.string(),
    metodoPagoId: z.string(),
    monto: z.number(),
    discount: z.number().optional(),
    direccion: z.string().optional(),
    extras: z.array(z.string().optional()),
    roomId: z.string().optional(),
});
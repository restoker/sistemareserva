import { z } from "zod";

export const checkoutSchema = z.object({
    tipoDocumentoId: z.string().min(1, "El tipo de documento es requerido"),
    tipoComprobanteId: z.string().min(1, "El tipo de comprobante es requerido"),
    numeroDocumento: z.string().min(1, "El número de documento es requerido"),
    nombreCompleto: z.string().min(1, "El nombre completo es requerido"),
    telefono: z.string().min(1, "El teléfono es requerido"),
    metodoPagoId: z.string().min(1, "El método de pago es requerido"),
    monto: z.number(),
    discount: z.number().optional(),
    direccion: z.string().optional(),
    extras: z.array(z.string().optional()),
    roomId: z.string().optional(),
    isRoom: z.boolean().optional(),
});
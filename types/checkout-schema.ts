import { z } from "zod";

export const checkoutExtraItemSchema = z.object({
    id: z.string().min(1),
    isRecojo: z.boolean(),
});

export const checkoutSchema = z.object({
    tipoDocumentoId: z.string().min(1, "El tipo de documento es requerido"),
    tipoComprobanteId: z.string().optional(),
    numeroDocumento: z.string().min(1, "El número de documento es requerido"),
    nombreCompleto: z.string().min(1, "El nombre completo es requerido"),
    telefono: z.string().min(1, "El teléfono es requerido"),
    metodoPagoId: z.string().min(1, "El método de pago es requerido"),
    monto: z.number(),
    discount: z.number().optional(),
    direccion: z.string().optional(),
    extras: z.array(checkoutExtraItemSchema),
    roomId: z.string().optional(),
    isRoom: z.boolean().optional(),
});
import z from "zod";

export const crearExtraSchema = z.object({
    id: z.uuid().optional(),
    productoId: z.uuid().optional(),
    cantidad: z.int().positive(),
    habitacionId: z.string(),
    tipoPagoId: z.string().optional(),
    tipoComprobanteId: z.number().optional(),
    // tipoCliente: z.enum(['local', 'personal', 'turista']),
});
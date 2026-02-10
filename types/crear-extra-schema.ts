import z from "zod";

export const crearExtraSchema = z.object({
    id: z.uuid().optional(),
    productoId: z.uuid().optional(),
    precio: z.number(),
    cantidad: z.int(),
    habitacionId: z.string(),
    tipoCliente: z.enum(['local', 'personal', 'turista']),
});
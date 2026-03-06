import z from "zod";

export const ventaMarketSchema = z.object({
    id: z.string().optional(),
    total: z.number(),
    tipoComprobanteId: z.string(),
    order: z.array(z.object({
        id: z.string(),
        cantidad: z.number(),
    })),
    lugarId: z.string(),
    tipocliente: z.string(),
    tipoDePagoId: z.string(),
    habitacionId: z.string().optional(),
})
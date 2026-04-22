import z from "zod";

export const PagoACreditoSchema = z.object({
    id: z.string(),
    tipoPagoId: z.string(),
    monto: z.number(),
    cajaId: z.string(),
})
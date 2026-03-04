import z from "zod";

export const crearVentaSchema = z.object({
    order: z.array(z.object({
        id: z.string(),
        cantidad: z.number(),
    })),
    lugarId: z.string(),
    tipocliente: z.string(),
})
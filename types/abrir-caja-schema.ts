import z from "zod";

export const abrirCajaSchema = z.object({
    montoInicial: z.number().min(0),
    fecha: z.string(),
})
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
    tipoDeDocumentoId: z.string().optional().refine((value) => {
        if (!value) return true;
        return value.length >= 1;
    }, "El tipo de documento debe tener al menos 1 caracter"),
    numeroDocumento: z.string().optional().refine((value) => {
        if (!value) return true;
        return value.length >= 1;
    }, "El numero de documento debe tener al menos 1 caracter"),
    cliente: z.string().optional().refine((value) => {
        if (!value) return true;
        return value.length >= 1;
    }, "El nombre del cliente debe tener al menos 1 caracter"),
    direccion: z.string().optional().refine((value) => {
        if (!value) return true;
        return value.length >= 1;
    }, "La direccion debe tener al menos 1 caracter"),
})
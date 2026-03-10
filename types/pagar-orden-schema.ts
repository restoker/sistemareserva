import z from "zod";

export const pagarOrdenSchema = z.object({
    tipoDePagoId: z.string().min(1, "El tipo de pago es requerido"),
    tipoComprobanteId: z.string().min(1, "El tipo de comprobante es requerido"),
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
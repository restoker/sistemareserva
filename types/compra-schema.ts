import z from "zod";

export const compraSchema = z.object({
    id: z.string().optional(),
    monto: z.number().optional(),
    numeroComprobante: z.string(),
    isACredito: z.boolean(),
    numeroDiasCredito: z.number().optional(),
    fechaComprobante: z.date(),
    userId: z.string(),
    idProveedor: z.string(),
    cajaId: z.string(),
    idsProductos: z.array(z.object({
        productoId: z.string(),
        cantidad: z.number(),
        precioCompra: z.number(),
    })),
    montoActualCaja: z.number().optional(),
    // cantidad: z.number(),
    // precioCompra: z.number(),
})
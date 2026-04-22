import z from "zod";

export const compraSchema = z.object({
    id: z.string().optional(),
    monto: z.number().optional(),
    numeroComprobante: z.string().min(1, 'Comprobante no válido'),
    comprobanteId: z.string().min(1, 'Tipo comprobante no válido'),
    tipoPago: z.string().min(1, 'Forma de pago no válida'),
    isACredito: z.boolean().optional(),
    numeroDiasCredito: z.number().optional().refine((value) => {
        if (!value) return true;
        if (value) {
            if (value <= 0) {
                return false;
            }
        }
        return true;
    }, { message: 'El número de días debe ser un valor válido, mayor o igual a 1' }),
    fechaComprobante: z.date(),
    // userId: z.string(),
    idProveedor: z.string().min(1, 'Proveedor no válido'),
    cajaId: z.string(),
    idsProductos: z.array(z.object({
        productoId: z.string(),
        cantidad: z.number(),
        precioCompra: z.number(),
    })).optional(),
    // montoActualCaja: z.number().optional(),
    // cantidad: z.number(),
    // precioCompra: z.number(),
})
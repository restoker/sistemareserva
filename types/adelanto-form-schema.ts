import z from "zod";

export const adelantoFormSchema = z.object({
    id: z.uuid(),
    monto: z.number().refine((value) => {
        if (value <= 0) {
            return false;
        }
        return true;
    }, 'La cantidad debe ser mayor a 0'),
    descripcion: z.string().min(1, 'La descripción debe tener al menos 1 carácter'),
    tipoPagoId: z.string().min(4, 'El tipo de pago debe ser seleccionado'),
    tipoComprobanteId: z.string().min(4, 'El tipo de comprobante debe ser seleccionado'),
});
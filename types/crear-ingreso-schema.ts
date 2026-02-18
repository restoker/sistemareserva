import z from "zod";

export const crearIngresoSchema = z.object({
    id: z.uuid().optional().refine((value) => {
        if (!value) return true;
        return true;
    }, "El id es requerido"),
    monto: z.number(),
    descripcion: z.string().min(1, "La descripción debe tener al menos 1 carácter"),
    tipoPagoId: z.uuid(),
})
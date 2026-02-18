import z from "zod";

export const crearIngresoSchema = z.object({
    id: z.uuid().optional().refine((value) => {
        if (!value) return true;
        return true;
    }, "El id es requerido"),
    monto: z.number().positive("El monto debe ser mayor a 0"),
    descripcion: z.string().min(1, "Debe ser mas descriptivo, para que el usuario pueda entender que es el ingreso"),
    tipoPagoId: z.uuid(),
})
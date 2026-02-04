import z from "zod";

export const crearLugarSchema = z.object({
    id: z.string().optional(),
    nombre: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
    activo: z.boolean().optional(),
})
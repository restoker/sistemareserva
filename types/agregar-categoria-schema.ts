import z from "zod";

export const agregarCategoriaSchema = z.object({
    id: z.string().optional(),
    nombre: z.string().min(3).max(255),
    activo: z.boolean().optional(),
});
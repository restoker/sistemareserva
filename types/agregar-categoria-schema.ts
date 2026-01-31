import z from "zod";

export const agregarCategoriaSchema = z.object({
    id: z.string().optional(),
    nombre: z.string().min(3, { message: 'El nombre debe tener al menos 3 caracteres' }).max(255, { message: 'El nombre debe tener menos de 255 caracteres' }),
    activo: z.boolean().optional(),
});
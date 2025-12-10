import z from "zod";

export const crearTipoHabitacionSchema = z.object({
    nombre: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
    imagen: z.string(),
}); 
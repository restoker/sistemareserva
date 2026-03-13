import z from "zod";

export const cambiarHabitacionSchema = z.object({
    habitacionId: z.string(),
})
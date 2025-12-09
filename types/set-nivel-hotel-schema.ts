import z from "zod";

export const setNivelHotelSchema = z.object({
    nivel: z.number('Debe ingresar un número').min(1, "El nivel de su hotel debe ser al menos de 1 piso"),
})
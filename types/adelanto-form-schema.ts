import z from "zod";

export const adelantoFormSchema = z.object({
    id: z.uuid(),
    cantidad: z.number().refine((value) => {
        if (value <= 0) {
            return false;
        }
        return true;
    }, 'La cantidad debe ser mayor a 0'),
});
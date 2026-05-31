import z from "zod";
import type { ZonedDateTime } from '@internationalized/date';


export const reporteMesSChema = z.object({
    fecha: z.custom<ZonedDateTime>(),
    month: z.number().optional(),
    year: z.number().optional(),
})
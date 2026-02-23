import { ZonedDateTime } from "@internationalized/date";
import z from "zod";

export const filterIngresosFechaSchema = z.object({
    fechaInicial: z.custom<ZonedDateTime>(),
    fechaFinal: z.custom<ZonedDateTime>(),
    fechaInicialString: z.date().optional(),
    fechaFinalString: z.date().optional(),
});
import { ZonedDateTime } from "@internationalized/date";
import z from "zod";

export const filterEgresosFechaSchema = z.object({
    fechaInicial: z.custom<ZonedDateTime>(),
    fechaFinal: z.custom<ZonedDateTime>(),
});
import { ZonedDateTime } from "@internationalized/date";
import z from "zod";

export const crearEgresoSchema = z.object({
    id: z.uuid().optional(),
    motivo: z.enum(["compras", "servicios", "remuneracion", "administrativo", "caja-fuerte"]),
    tipo: z.enum(["ticket", "boleta", "factura", "recivo-honorario"]).or(z.string()).optional(),
    serie: z.string().optional().refine((value) => {
        if (!value) return true;
        if (value.trim().length < 1) return false;
        return true;
    }, "La serie debe tener al menos 1 carácter"),
    numero: z.string().optional().refine((value) => {
        if (!value) return true;
        if (value.trim().length < 1) return false;
        return true;
    }, "El número debe tener al menos 1 carácter"),
    fecha: z.date().optional(),
    fechaBoleta: z.custom<ZonedDateTime>().optional(),
    monto: z.number(),
    descripcion: z.string().min(1, "La descripción debe tener al menos 1 carácter"),
    estado: z.enum(["activo", "inactivo"]).optional(),
})
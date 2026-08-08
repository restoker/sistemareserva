import z from "zod";

export const crearHabitacionSchema = z.object({
    id: z.uuid().optional(),
    numero: z.number().refine((value) => {
        if (value <= 0) {
            return false;
        }
        return true;
    }, 'El numero debe ser mayor a 0'),
    nivel: z.string('Debe seleccionar un nivel').min(1, 'Debe seleccionar un nivel'),
    categoria: z.string('Debe seleccionar una categoria').trim().min(1, 'Debe seleccionar una categoria'),
    precio: z.number().refine((value) => {
        if (value <= 0) {
            return false;
        }
        return true;
    }, 'El precio debe ser mayor a 0'),
    descripcion: z.string().max(255, 'La descripción no puede exceder los 255 caracteres').optional(),
    amenities: z.array(z.string()).min(1, 'Debe seleccionar al menos una amenidad'),
    disponible: z.boolean().optional(),
    capacidad: z.number().optional().refine((value) => {
        if (!value) return true;
        if (value <= 0) {
            return false;
        }
        return true;
    }, 'La capacidad debe ser mayor a 0'),
    estado: z.enum(['disponible', 'ocupada', 'mantenimiento']).optional(),
});
import z from "zod";

export const createUserSchema = z.object({
    id: z.string().optional(),
    name: z.string().trim().min(1, "El nombre es requerido"),
    lastname: z.string().trim().min(1, "El apellido es requerido"),
    username: z.string().trim().min(1, "El nombre de usuario debe ser mas descriptivo"),
    email: z.string().trim().min(1, "El email es requerido"),
    password: z.string().trim().min(4, "La contraseña debe tener al menos 4 caracteres"),
    newPassword: z.string().optional().refine((value) => {
        if (!value) return true;
        if (value) {
            if (value.length >= 4) {
                return true;
            }
        }
        return false;
    }, "La contraseña debe tener al menos 4 caracteres"),
    role: z.enum(['admin', 'superadmin', 'recepcionista', 'saler']),
    imagen: z.string().optional(),
    firma: z.string().optional(),
    isActive: z.boolean().optional(),
})
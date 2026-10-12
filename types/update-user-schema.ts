import z from "zod";

export const updateUserSchema = z.object({
    id: z.string(),
    rol: z.optional(z.enum(['admin', 'superadmin', 'recepcionista', 'saler', 'encargado'])).nullable(),
    newPassword: z.string().optional().nullable().refine((value) => {
        if (!value) return true;
        return value.length >= 4;
    }, { message: 'Debe de elegir una contraseña mas segura' }),
    name: z.string().optional().nullable(),
    lastname: z.string().optional().nullable(),
    email: z.email().or(z.string().optional().nullable()),
    username: z.string().optional().nullable(),
    image: z.string().optional().nullable(),
    firma: z.string().optional().nullable(),
})
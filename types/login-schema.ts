import z from "zod";

export const loginSchema = z.object({
    username: z.string().min(5, { message: "El usuario debe tener al menos 5 caracteres" }).max(50, { message: "El usuario excedio el limite de caracteres" }),
    password: z.string(),
    // code: z.optional(z.string()),
});
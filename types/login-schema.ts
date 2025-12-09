import z from "zod";

export const loginSchema = z.object({
    username: z.string().trim().max(50, { message: "El usuario excedio el limite de caracteres" }),
    password: z.string().trim(),
    // code: z.optional(z.string()),
});
'use server';

import { loginSchema } from "@/types/login-schema";
import { actionClient } from "@/types/safe-action";
import db from "..";
import bcrypt from 'bcryptjs';
import { signIn } from "../auth";

export const loginWithUserAndPasswordAction = actionClient
    .inputSchema(loginSchema)
    .action(async ({ parsedInput: { username, password } }) => {
        try {
            const existe = await db.query.users.findFirst({
                where: (users, { eq }) => eq(users.username, username.toLowerCase())
            });
            if (!existe) return { ok: false, msg: 'Usuario o password incorrecto' };
            const passwordValid = await bcrypt.compare(password, existe.password);
            if (!passwordValid) return { ok: false, msg: 'Usuario o password incorrecto' };
            const user = await signIn('credentials', {
                ...{ username, password },
                redirect: false,
            });
            return { ok: true, msg: 'Bienvenido nuevamente' };
        } catch (e) {
            return { ok: false, msg: 'Error al iniciar sesión' };
        }
    })
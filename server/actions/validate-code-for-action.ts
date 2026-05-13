'use server';

import { eq } from "drizzle-orm";
import db from "..";
import { twoFactorTokens } from "../schema";
import { sendTwoFactorTokenByEmail } from "./email";
import { generateTwoFactorToken, getTwoFactorTokenByEmail } from "./tokens";

export const validatCodeAction = async (type: 'send' | 'verify' | 'authorized', code: string = '') => {
    console.log({ code });
    try {
        const userAdmin = await db.query.users.findFirst({
            where: (users, { eq }) => eq(users.email, process.env.EMAIL_ADMIN || '')
        })

        if (!userAdmin) return { ok: false, msg: 'El correo del administrador no se encontro' };

        if (type === 'send') {
            const token = await generateTwoFactorToken(userAdmin.email, userAdmin.id);
            if (!token) return { ok: false, msg: 'Token not generated' };
            await sendTwoFactorTokenByEmail(token[0].email, token[0].token);
            return { ok: true, msg: 'Se envio un token de autenticación a su correo', type: 'send' };
        } else if (type === 'verify') {
            const twoFactorToken = await getTwoFactorTokenByEmail(process.env.EMAIL_ADMIN || '');
            if (!twoFactorToken) return { ok: false, msg: 'Token no válido' };
            if (twoFactorToken.token !== code) return { ok: false, msg: 'Invalid token' };
            const hasExpired = new Date(twoFactorToken.expires) < new Date();
            if (hasExpired) return { ok: false, msg: 'Su token a expirado' };
            await db.delete(twoFactorTokens).where(eq(twoFactorTokens.id, twoFactorToken.id));
            return { ok: true, msg: 'Codigo verificado, acceso autorizado', type: 'authorized' };
        } else {
            // aqui se podria agregar la logica para autorizar la accion
            return { ok: false, msg: ':D nothing to Do' };
        }

        // if (code && code.length > 0) {

        // } else {

        // }

        return { ok: true, msg: 'Codigo valido', type: 'authorized' }
    } catch (e) {
        console.log(e);
        return { ok: false, msg: 'Error en el servidor' };
    }

}
'use server';

import { actionClient } from "@/types/safe-action";
import { createUserSchema } from "@/types/create-user-schema";
import db from "@/server";
import { users } from "@/server/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import * as bcryptjs from "bcryptjs";

import { saveDocumentoAdjunto } from "@/lib/save-document";
import fs from "fs";
import path from "path";

export const crearUsuarioAction = actionClient
    .inputSchema(createUserSchema)
    .action(async ({ parsedInput: { id, name, lastname, username, email, password, role, imagen, firma, isActive, newPassword } }) => {
        console.log({ username });
        try {
            if (id) {
                let newPassoword;

                if (password) {
                    const salt = await bcryptjs.genSalt(10);
                    newPassoword = await bcryptjs.hash(password, salt);
                }

                // Manejo de firma local si se actualiza
                let firmaFinal = firma;
                if (firma) {
                    const userExist = await db.query.users.findFirst({
                        where: (u, { eq }) => eq(u.id, id),
                    });
                    if (userExist?.firma && userExist.firma !== firma) {
                        if (userExist.firma.startsWith('/uploads/')) {
                            const oldPath = path.join(process.cwd(), 'public', userExist.firma);
                            if (fs.existsSync(oldPath)) {
                                await fs.promises.unlink(oldPath).catch(() => {});
                            }
                        }
                        await db.update(users).set({ firma: null }).where(eq(users.id, id));
                    }
                    const savedPath = await saveDocumentoAdjunto(firma, `firma_${username.toLowerCase()}`);
                    if (savedPath) firmaFinal = savedPath;
                }

                // actualizar usuario
                await db.update(users).set({
                    ...(email && { email: email.toLowerCase() }),
                    ...(name && { name: name.toLowerCase() }),
                    ...(lastname && { lastname: lastname.toLowerCase() }),
                    ...(username && { username: username.toLowerCase() }),
                    ...(password && { password: newPassoword }),
                    ...(role && { role: role as "saler" | "admin" | "superadmin" | "recepcionista" }),
                    ...(imagen && { image: imagen }),
                    ...(firmaFinal !== undefined && { firma: firmaFinal }),
                    ...(isActive !== undefined && { isActive }),
                }).where(eq(users.id, id));
                revalidatePath('/dashboard/administracion/usuarios');
                return { ok: true, msg: 'El usuario fue actualizado correctamente' };
            }
            // verificar si el usuario existe
            const usuario = await db.query.users.findFirst({
                where: (users, { eq }) => eq(users.username, username)
            });

            if (usuario) return { ok: false, msg: 'El nombre de usuario ya existe' };

            let firmaLocal = firma;
            if (firma) {
                const savedPath = await saveDocumentoAdjunto(firma, `firma_${username.toLowerCase()}`);
                if (savedPath) firmaLocal = savedPath;
            }

            const salt = await bcryptjs.genSalt(10);
            const hashPassword = await bcryptjs.hash(password, salt);
            await db.insert(users).values({
                name: name.toLowerCase(),
                lastname: lastname.toLowerCase(),
                username: username.toLowerCase(),
                email: email.toLowerCase(),
                password: hashPassword,
                role: role as "saler" | "admin" | "superadmin" | "recepcionista",
                ...(imagen && { image: imagen }),
                ...(firmaLocal && { firma: firmaLocal }),
            });
            revalidatePath('/dashboard/administracion/usuarios');
            return { ok: true, msg: 'Usuario creado correctamente' };
        } catch (e) {
            console.log(e);
            return { ok: false, msg: 'No se pudo crear el usuario' };
        }
    })

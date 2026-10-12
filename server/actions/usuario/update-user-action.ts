'use server';

import db from "@/server";
import { users } from "@/server/schema";
import { actionClient } from "@/types/safe-action";
import { updateUserSchema } from "@/types/update-user-schema";
import * as bcryptjs from "bcryptjs";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import fs from "fs";
import path from "path";
import { saveDocumentoAdjunto } from "@/lib/save-document";

export const updateUsersAction = actionClient
    .inputSchema(updateUserSchema)
    .action(async ({ parsedInput: { id, rol, newPassword, name, lastname, email, username, image, firma } }) => {
        try {
            // 1. Verificar si el usuario existe en la base de datos
            const userExist = await db.query.users.findFirst({
                where: (users, { eq }) => eq(users.id, id),
            });

            if (!userExist) {
                return { ok: false, msg: 'El usuario no existe' };
            }

            // 2. Comprobar si se ha agregado una nueva firma
            const hayNuevaFirma = Boolean(
                firma &&
                firma.trim().length > 0 &&
                firma !== userExist.firma
            );
            const seEliminoFirma = firma === null || (typeof firma === 'string' && firma.trim() === '');

            // 3. Si se agregó una nueva firma, primero eliminar la firma anterior almacenada localmente
            if (hayNuevaFirma && userExist.firma) {
                // Eliminar archivo local en disco si la firma anterior era una ruta guardada
                if (userExist.firma.startsWith('/uploads/')) {
                    try {
                        const filePath = path.join(process.cwd(), 'public', userExist.firma);
                        if (fs.existsSync(filePath)) {
                            await fs.promises.unlink(filePath);
                        }
                    } catch (err) {
                        console.error('Error al eliminar archivo local de firma anterior:', err);
                    }
                }

                // Eliminar la firma anterior en la base de datos primero
                await db.update(users).set({ firma: null }).where(eq(users.id, id));
            } else if (seEliminoFirma && userExist.firma) {
                // Si el usuario decidió quitar la firma existente
                if (userExist.firma.startsWith('/uploads/')) {
                    try {
                        const filePath = path.join(process.cwd(), 'public', userExist.firma);
                        if (fs.existsSync(filePath)) {
                            await fs.promises.unlink(filePath);
                        }
                    } catch (err) {
                        console.error('Error al eliminar archivo de firma:', err);
                    }
                }
            }

            // 4. Procesar y guardar la nueva firma de forma local en disco
            let firmaFinal: string | null | undefined = undefined;
            if (hayNuevaFirma && firma) {
                const savedPath = await saveDocumentoAdjunto(
                    firma,
                    `firma_${(username || userExist.username || 'usuario').toLowerCase()}`
                );
                firmaFinal = savedPath || firma;
            } else if (seEliminoFirma) {
                firmaFinal = null;
            }

            let nuevoPassword;
            if (newPassword) {
                const salt = await bcryptjs.genSalt(10);
                nuevoPassword = await bcryptjs.hash(newPassword, salt);
            }

            // 5. Actualizar los datos del usuario y agregar la nueva firma si corresponde
            await db.update(users).set({
                ...(email && { email: email.toLowerCase() }),
                ...(name && { name: name.toLowerCase() }),
                ...(lastname && { lastname: lastname.toLowerCase() }),
                ...(username && { username: username.toLowerCase() }),
                ...(newPassword && { password: nuevoPassword }),
                ...(rol && { role: rol as "saler" | "admin" | "superadmin" | "recepcionista" | "encargado" }),
                ...(image && { image }),
                ...(firmaFinal !== undefined && { firma: firmaFinal }),
            }).where(eq(users.id, id));

            revalidatePath('/dashboard/administracion/usuarios');
            return { ok: true, msg: 'El usuario fue actualizado correctamente' };
        } catch (e) {
            return { ok: false, msg: 'Error al actualizar el usuario' };
        }
    }); 
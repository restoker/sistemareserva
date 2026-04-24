'use server';

import db from "@/server";
import { users } from "@/server/schema";
import { actionClient } from "@/types/safe-action";
import { updateUserSchema } from "@/types/update-user-schema";
import * as bcryptjs from "bcryptjs";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export const updateUsersAction = actionClient
    .inputSchema(updateUserSchema)
    .action(async ({ parsedInput: { id, rol, newPassword, name, lastname, email, username, image } }) => {
        try {
            let nuevoPassword;
            if (newPassword) {
                const salt = await bcryptjs.genSalt(10);
                nuevoPassword = await bcryptjs.hash(newPassword, salt);
            }
            await db.update(users).set({
                ...(email && { email: email.toLowerCase() }),
                ...(name && { name: name.toLowerCase() }),
                ...(lastname && { lastname: lastname.toLowerCase() }),
                ...(username && { username: username.toLowerCase() }),
                ...(newPassword && { password: nuevoPassword }),
                ...(rol && { role: rol as "saler" | "admin" | "superadmin" | "recepcionista" | "encargado" }),
                ...(image && { imagen: image }),
            }).where(eq(users.id, id));
            revalidatePath('/dashboard/administracion/usuarios');
            return { ok: true, mag: 'El usuario fue actualizado correctamente' };
        } catch (e) {
            return { ok: false, msg: 'Error al actualizar el usuario' };
        }
    }); 
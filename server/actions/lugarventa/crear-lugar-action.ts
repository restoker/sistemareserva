'use server';

import { actionClient } from "@/types/safe-action";
import { crearLugarSchema } from "@/types/crear-lugar-schema";
import db from "@/server";
import { lugarVenta } from "@/server/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export const crearLugarAction = actionClient
    .inputSchema(crearLugarSchema)
    .action(async ({ parsedInput: { nombre, activo, id } }) => {
        try {
            if (id) {
                // verificar si el lugar existe
                if (nombre) {
                    const lugar = await db.query.lugarVenta.findFirst({
                        where: (lugarVenta, { eq }) => eq(lugarVenta.nombre, nombre.toLowerCase()),
                    });
                    if (lugar) return { ok: false, msg: 'El lugar de venta ya existe' };
                }
                await db.update(lugarVenta).set({
                    ...(nombre && { nombre: nombre.toLowerCase() }),
                    ...(activo && { activo }),
                }).where(eq(lugarVenta.id, id));
                revalidatePath('/dashboard/market/lugar');
                return { ok: true, msg: 'Lugar de venta actualizado correctamente' };
            }

            const lugar = await db.query.lugarVenta.findFirst({
                where: (lugarVenta, { eq }) => eq(lugarVenta.nombre, nombre.toLowerCase()),
            });

            if (lugar) return { ok: false, msg: 'El lugar de venta ya existe' };

            await db.insert(lugarVenta).values({
                nombre: nombre.toLowerCase(),
                activo: true,
            });

            revalidatePath('/dashboard/market/lugar');

            return { ok: true, msg: 'Lugar de venta creado correctamente' };

        } catch (e) {
            return { ok: false, msg: 'Error al crear el lugar de venta' };
        }
    })
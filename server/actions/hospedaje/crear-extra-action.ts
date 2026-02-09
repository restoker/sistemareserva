'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { adicional } from "@/server/schema";
import { crearExtraSchema } from "@/types/crear-extra-schema";
import { actionClient } from "@/types/safe-action";
import z from "zod";

export const crearExtraAction = actionClient
    .inputSchema(crearExtraSchema)
    .action(async ({ parsedInput: { productoId, id, cantidad, habitacionId } }) => {

        try {
            const session = await auth()
            if (!session?.user) return { ok: false, msg: 'No tiene permiso para realizar esta operación' };
            // verificar si el producto existe
            const productoExister = await db.query.producto.findFirst({
                where: (producto, { eq }) => eq(producto.id, productoId),
            })
            if (!productoExister) return { ok: false, msg: 'El producto no existe' };
            // verificar si la habitacion existe
            const habitacionExister = await db.query.habitacion.findFirst({
                where: (habitacion, { eq }) => eq(habitacion.id, habitacionId),
            })
            if (!habitacionExister) return { ok: false, msg: 'La habitacion no existe' };

            const extra = await db.insert(adicional).values({
                cantidad,
                habitacionId: habitacionExister.id,
                precio: productoExister.precioVenta,
                productoId: productoExister.id,
                observacion: '',
                isActive: true,
                isPaid: false,
                createdByUserId: session.user.id,
            })
        } catch (e) {
            return { ok: false, msg: 'Error al crear el extra' }
        }

    })
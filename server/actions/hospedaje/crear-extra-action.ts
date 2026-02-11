'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { adicional, producto } from "@/server/schema";
import { crearExtraSchema } from "@/types/crear-extra-schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export const crearExtraAction = actionClient
    .inputSchema(crearExtraSchema)
    .action(async ({ parsedInput: { productoId, id, cantidad, habitacionId } }) => {
        try {
            const session = await auth();
            if (!session?.user) return { ok: false, msg: 'No tiene permiso para realizar esta operación' };
            // verificar si el producto existe
            const productoExiste = await db.query.producto.findFirst({
                where: (producto, { eq }) => eq(producto.id, productoId!),
            });
            if (!productoExiste) return { ok: false, msg: 'El producto no existe' };
            // verificar si la habitacion existe
            const habitacionExiste = await db.query.habitacion.findFirst({
                where: (habitacion, { eq }) => eq(habitacion.id, habitacionId),
            });
            if (!habitacionExiste) return { ok: false, msg: 'La habitacion no existe' };
            // let precioProducto;
            // switch (tipoCliente) {
            //     case 'local':
            //         precioProducto = productoExiste.precioVenta;
            //         break;
            //     case 'personal':
            //         precioProducto = productoExiste.precioPersonal;
            //         break;
            //     case 'turista':
            //         precioProducto = productoExiste.precioTurista;
            //         break;
            //     default:
            //         return { ok: false, msg: 'Tipo de cliente no valido' };
            // }
            const totalAPagar = productoExiste.precioTurista * cantidad;
            await db.transaction(async (tx) => {
                if (productoExiste.stock < cantidad) {
                    return { ok: false, msg: `No hay stock suficiente, su stock es de: ${productoExiste.stock} unidades` };
                }

                await tx.update(producto).set({
                    stock: productoExiste.stock - cantidad,
                }).where(eq(producto.id, productoExiste.id));

                await tx.insert(adicional).values({
                    cantidad,
                    habitacionId: habitacionExiste.id,
                    precio: productoExiste.precioTurista,
                    productoId: productoExiste.id,
                    observacion: '',
                    isActive: true,
                    isPaid: false,
                    createdByUserId: session.user.id,
                    total: totalAPagar,
                });
            });

            revalidatePath('/dashboard/recepcion');
            revalidatePath('/dashboard/inventario');
            return { ok: true, msg: 'Extra creado correctamente' };
        } catch (e) {
            return { ok: false, msg: 'Error al crear el extra' };
        }
    })
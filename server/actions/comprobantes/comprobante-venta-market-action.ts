'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { comprobantePago, productoVenta, tipoComprobantePago } from "@/server/schema";
import { actionClient } from "@/types/safe-action";
import { ventaMarketSchema } from "@/types/venta-market-schema";
import { eq } from "drizzle-orm";

export const comprobanteVentaMarketAction = actionClient
    .inputSchema(ventaMarketSchema)
    .action(async ({ parsedInput: { id, lugarId, order, tipoComprobanteId, tipocliente, total, habitacionId = '' } }) => {
        try {
            // verficiar si el usuario existe
            const session = await auth();
            if (!session) return { ok: false, msg: 'No tiene permiso para esta operación' };
            const userId = session.user.id;
            // verificar si el lugar existe
            const lugarExiste = await db.query.lugarVenta.findFirst({
                where: (lugar, { eq }) => eq(lugar.id, lugarId)
            });
            if (!lugarExiste) return { ok: false, msg: 'El lugar de venta no existe' };

            // verficar si el comprobante de pago existe
            const tipoComprobanteExiste = await db.query.tipoComprobantePago.findFirst({
                where: (tipoComprobantePago, { eq }) => eq(tipoComprobantePago.id, Number(tipoComprobanteId))
            });
            if (!tipoComprobanteExiste) return { ok: false, msg: 'El tipo de comprobante de pago no existe' };

            let habitacion;

            if (habitacionId && habitacionId?.trim().length !== 0 && habitacionId.trim() !== '') {
                // verificar si la habitacion existe
                const habitacionExiste = await db.query.habitacion.findFirst({
                    where: (habitacion, { eq, and }) => and(eq(habitacion.id, habitacionId), eq(habitacion.estado, 'ocupado'))
                });
                if (!habitacionExiste) return { ok: false, msg: 'La habitacion no existe' };
                habitacion = habitacionExiste;
            }

            //obtener todos los productos
            const productos = order.map(async (product) => {
                const producto = await db.query.producto.findFirst({
                    where: (producto, { eq }) => eq(producto.id, product.id),
                    columns: {
                        id: true,
                        precioTurista: tipocliente === 'turista' ? true : false,
                        precioVenta: tipocliente === 'natural' ? true : false,
                        precioPersonal: tipocliente === 'personal' ? true : false,
                    }

                }) as { id: string, precio: number, cantidad: number };
                //producto.cantidad = product.quantity;
                return producto;
            });

            // calcular el total de ventas
            let realTotal = 0;
            for await (const prod of order) {
                const productoExiste = await db.query.producto.findFirst({
                    where: (producto, { eq }) => eq(producto.id, prod.id),
                });
                if (!productoExiste) return { ok: false, msg: 'El producto no existe' };
                if (tipocliente === 'natural') {
                    realTotal += productoExiste.precioVenta * prod.cantidad;
                } else if (tipocliente === 'turista') {
                    realTotal += productoExiste.precioTurista * prod.cantidad;
                } else if (tipocliente === 'personal') {
                    realTotal += productoExiste.precioPersonal * prod.cantidad;
                }
            }

            if (realTotal !== total) return { ok: false, mag: 'La data esta corrupta, su cuenta puede ser bloqueada' };

            if (habitacion) {

            }

            await db.transaction(async (tx) => {
                tipoComprobanteExiste.correlative = tipoComprobanteExiste.correlative + 1;
                await tx.update(tipoComprobantePago).set({
                    correlative: tipoComprobanteExiste.correlative,
                }).where(eq(tipoComprobantePago.id, tipoComprobanteExiste.id));
                const newNumero = String(tipoComprobanteExiste.correlative).padStart(9, '0');

                await tx.insert(comprobantePago).values({
                    numero: newNumero,
                    monto: realTotal,
                    estado: true,
                    createdAt: new Date(),
                    updateAt: new Date(),
                    createdByUserId: userId,
                    tipoComprobantePagoId: tipoComprobanteExiste.id,
                });

                productos.map(async (prod) => {
                    await tx.insert(productoVenta).values({
                        cantidad: (await prod).cantidad,
                        precio: (await prod).precio,
                        productoId: (await prod).id,
                        createdAt: new Date(),
                        createdByUserId: userId,
                        comprobantePagoId: tipoComprobanteExiste.id,
                    });
                })

            });


            return { ok: true, msg: 'Venta creada correctamente' };
        } catch (e) {
            return { ok: false, msg: 'Error al crear la venta' };
        }
    })
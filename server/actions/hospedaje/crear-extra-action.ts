'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { adicional, comprobantePago, kardex, producto, productoVenta, tipoComprobantePago, venta } from "@/server/schema";
import { crearExtraSchema } from "@/types/crear-extra-schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export const crearExtraAction = actionClient
    .inputSchema(crearExtraSchema)
    .action(async ({ parsedInput: { productoId, id, cantidad, habitacionId, tipoPagoId, tipoComprobanteId } }) => {
        try {
            // const tipoComprobanteId = 8;
            const session = await auth();
            if (!session?.user) return { ok: false, msg: 'No tiene permiso para realizar esta operación' };

            // if(!tipo)
            const cajaExiste = await db.query.caja.findFirst({
                where: (caja, { eq }) => eq(caja.estado, 'abierto'),
            });

            if (!cajaExiste) return { ok: false, msg: 'No hay ninguna caja abierta' };

            const userId = session.user.id;
            // verificar si el producto existe
            const productoExiste = await db.query.producto.findFirst({
                where: (producto, { eq }) => eq(producto.id, productoId!),
            });
            if (!productoExiste) return { ok: false, msg: 'El producto no existe' };
            // verificar si la habitacion existe
            const habitacionExiste = await db.query.habitacion.findFirst({
                where: (habitacion, { eq }) => eq(habitacion.id, habitacionId),
                // with: {
                //     estadias: {
                //         where: (estadia, { eq }) => eq(estadia.checkOut, false),
                //     },
                // }
            });
            // console.log(habitacionExiste);
            // return { ok: true, msg: 'Todo bien' };
            if (!habitacionExiste) return { ok: false, msg: 'La habitacion no existe' };

            // verficar si el comprobante de pago existe
            const tipoComprobanteExiste = await db.query.tipoComprobantePago.findFirst({
                where: (tipoComprobantePago, { eq }) => eq(tipoComprobantePago.nombre, 'Ticket'),
            });

            if (!tipoComprobanteExiste) return { ok: false, msg: 'El tipo de comprobante de pago no existe' };

            const tipoDePagoExiste = await db.query.tipoPago.findFirst({
                where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoId),
            });

            if (!tipoDePagoExiste) return { ok: false, msg: 'El tipo de pago no existe' };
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
                // 
                tipoComprobanteExiste.correlative = tipoComprobanteExiste.correlative + 1;

                await tx.update(tipoComprobantePago).set({
                    correlative: tipoComprobanteExiste.correlative,
                }).where(eq(tipoComprobantePago.id, tipoComprobanteExiste.id));

                const newNumero = String(tipoComprobanteExiste.correlative).padStart(9, '0');

                const nuevoComprobante = await tx.insert(comprobantePago).values({
                    numero: newNumero,
                    monto: totalAPagar,
                    estado: true,
                    createdAt: new Date(),
                    updateAt: new Date(),
                    createdByUserId: userId,
                    tipoComprobantePagoId: tipoComprobanteExiste.id,
                }).returning();
                // 
                const nuevaVenta = await tx.insert(venta).values({
                    lugarVentaId: productoExiste.lugarVentaId,
                    comprobantePagoId: nuevoComprobante[0].id,
                    createdAt: new Date(),
                    createdByUserId: userId,
                    tipoDePagoId: tipoDePagoExiste.id,
                    cajaId: cajaExiste.id,
                    isTemporal: true,
                }).returning();

                const productoInKardex = await tx.query.kardex.findFirst({
                    where: (kardex, { eq }) => eq(kardex.productId, productoExiste.id)
                });

                if (!productoInKardex) {
                    // TODO: crear el kardex
                    await tx.insert(kardex).values({
                        productId: productoExiste.id,
                        quantity: cantidad,
                        precio: productoExiste.precioTurista,
                        valance: cantidad,
                        type: 'OUT',
                        reference: nuevoComprobante[0].numero,
                    });
                } else {
                    await tx.insert(kardex).values({
                        productId: productoExiste.id,
                        quantity: cantidad,
                        precio: productoExiste.precioTurista,
                        valance: productoInKardex.quantity + cantidad,
                        type: 'OUT',
                        reference: nuevoComprobante[0].numero,
                    });
                }

                const nuevanVentaCreada = nuevaVenta[0].id;

                await tx.update(producto).set({
                    stock: productoExiste.stock - cantidad,
                }).where(eq(producto.id, productoExiste.id));

                await tx.insert(productoVenta).values({
                    productoId: productoExiste.id,
                    ventaId: nuevanVentaCreada,
                    precio: productoExiste.precioTurista,
                    cantidad: cantidad,
                    createdByUserId: userId,
                })

                await tx.insert(adicional).values({
                    cantidad,
                    habitacionId: habitacionExiste.id,
                    precio: productoExiste.precioTurista,
                    productoId: productoExiste.id,
                    observacion: 'Cargado a la habitación',
                    isActive: true,
                    isPaid: tipoDePagoExiste.nombre === 'Falta pagar' ? false : true,
                    createdByUserId: userId,
                    total: totalAPagar,
                    ventaId: nuevanVentaCreada,
                });
            });

            revalidatePath('/dashboard/recepcion');
            revalidatePath('/dashboard/inventario');
            return { ok: true, msg: `Extra cargado a la habitacion ${habitacionExiste.nombre}` };
        } catch (e) {
            return { ok: false, msg: 'Error al crear el extra' };
        }
    })
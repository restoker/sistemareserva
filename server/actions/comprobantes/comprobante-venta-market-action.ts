'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { adicional, comprobantePago, kardex, producto, productoVenta, tipoComprobantePago, venta } from "@/server/schema";
import { actionClient } from "@/types/safe-action";
import { ventaMarketSchema } from "@/types/venta-market-schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export const comprobanteVentaMarketAction = actionClient
    .inputSchema(ventaMarketSchema)
    .action(async ({ parsedInput: { id, lugarId, order, tipoComprobanteId, tipocliente, total, habitacionId = '', tipoDePagoId, cliente, direccion, numeroDocumento, tipoDeDocumentoId } }) => {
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

            const cajaExiste = await db.query.caja.findFirst({
                where: (caja, { eq }) => eq(caja.estado, 'abierto'),
            });

            if (!cajaExiste) return { ok: false, mag: 'No hay ninguna caja abierta' };

            const tipoDePagoExiste = await db.query.tipoPago.findFirst({
                where: (tipoPago, { eq }) => eq(tipoPago.id, tipoDePagoId),
            })

            if (!tipoDePagoExiste) return { ok: false, msg: 'El tipo de pago no existe' };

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
                        stock: true,
                    }
                }) as { id: string, precioTurista: number | undefined, precioVenta: number | undefined, precioPersonal: number | undefined, cantidad: number, stock: number };
                producto.cantidad = product.cantidad;
                return producto;
            });
            const productosResolves = await Promise.all([...productos]);
            //console.log(await Promise.all(productos));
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

            let nuevanVentaCreada;

            if (habitacion) {
                const response = await db.transaction(async (tx) => {
                    tipoComprobanteExiste.correlative += 1;

                    await tx.update(tipoComprobantePago).set({
                        correlative: tipoComprobanteExiste.correlative,
                    }).where(eq(tipoComprobantePago.id, tipoComprobanteExiste.id));

                    const newNumero = String(tipoComprobanteExiste.correlative).padStart(9, '0');

                    const nuevoComprobante = await tx.insert(comprobantePago).values({
                        numero: newNumero,
                        monto: realTotal,
                        estado: true,
                        createdAt: new Date(),
                        updateAt: new Date(),
                        createdByUserId: userId,
                        tipoComprobantePagoId: tipoComprobanteExiste.id,
                    }).returning();

                    const nuevaVenta = await tx.insert(venta).values({
                        lugarVentaId: lugarId,
                        comprobantePagoId: nuevoComprobante[0].id,
                        createdAt: new Date(),
                        createdByUserId: userId,
                        tipoDePagoId: tipoDePagoId,
                        cajaId: cajaExiste.id,
                    }).returning();

                    nuevanVentaCreada = nuevaVenta[0].id;
                    /*/ productos.map(async (prod) => {
                         await tx.insert(productoVenta).values({
                             cantidad: (await prod).cantidad,
                             precio: (await prod).precioTurista || (await prod).precioVenta || (await prod).precioPersonal || 0,
                             productoId: (await prod).id,
                             createdAt: new Date(),
                             createdByUserId: userId,
                             ventaId: nuevaVenta[0].id,
                         });
                     }); */
                    productosResolves.map(async (prod) => {
                        if (prod.stock < prod.cantidad) {
                            tx.rollback();
                            return { ok: false, msg: `No hay stock suficiente, su stock es de: ${prod.stock} unidades` };
                        }

                        const productoInKardex = await tx.query.kardex.findFirst({
                            where: (kardex, { eq }) => eq(kardex.productId, prod.id)
                        });

                        if (!productoInKardex) {
                            // TODO: crear el kardex
                            await tx.insert(kardex).values({
                                productId: prod.id,
                                quantity: prod.cantidad,
                                precio: prod.precioTurista as number,
                                valance: prod.cantidad,
                                type: 'OUT',
                                reference: nuevoComprobante[0].numero,
                            });
                        } else {
                            await tx.insert(kardex).values({
                                productId: prod.id,
                                quantity: prod.cantidad,
                                precio: prod.precioTurista as number,
                                valance: productoInKardex.quantity + prod.cantidad,
                                type: 'OUT',
                                reference: nuevoComprobante[0].numero,
                            });
                        }

                        await tx.update(producto).set({
                            stock: prod.stock - prod.cantidad,
                        }).where(eq(producto.id, prod.id));

                        await tx.insert(adicional).values({
                            observacion: `Cargado a la ${habitacion.nombre}`,
                            cantidad: prod.cantidad,
                            precio: prod.precioTurista || prod.precioVenta || prod.precioPersonal || 0,
                            habitacionId: habitacion.id,
                            createdAt: new Date(),
                            createdByUserId: userId,
                            ventaId: nuevaVenta[0].id,
                            total: prod.cantidad * (prod.precioTurista || prod.precioVenta || prod.precioPersonal || 0),
                            productoId: prod.id,
                        });

                    });
                    return { ok: true, msg: 'Todo bien' };
                });

                if (response.ok) {
                    revalidatePath('/dashboard/recivos');
                    revalidatePath('/dashboard/market');
                    return { ok: true, msg: 'Se creo la venta correctamente', data: { id: nuevanVentaCreada } }
                } else {
                    return { ok: false, msg: 'Ocurrio un error al insertar al data' }
                }

            }

            const response = await db.transaction(async (tx) => {
                tipoComprobanteExiste.correlative = tipoComprobanteExiste.correlative + 1;
                await tx.update(tipoComprobantePago).set({
                    correlative: tipoComprobanteExiste.correlative,
                }).where(eq(tipoComprobantePago.id, tipoComprobanteExiste.id));

                const newNumero = String(tipoComprobanteExiste.correlative).padStart(9, '0');

                const nuevoComprobante = await tx.insert(comprobantePago).values({
                    numero: newNumero,
                    monto: realTotal,
                    estado: true,
                    createdAt: new Date(),
                    updateAt: new Date(),
                    createdByUserId: userId,
                    tipoComprobantePagoId: tipoComprobanteExiste.id,
                }).returning();

                const nuevaVenta = await tx.insert(venta).values({
                    lugarVentaId: lugarId,
                    comprobantePagoId: nuevoComprobante[0].id,
                    createdAt: new Date(),
                    createdByUserId: userId,
                    tipoDePagoId: tipoDePagoId,
                    cajaId: cajaExiste.id,
                    ...(cliente && { cliente }),
                    ...(numeroDocumento && { numeroDocument: numeroDocumento }),
                    ...(direccion && { direccion }),
                    ...(tipoDeDocumentoId && { tipoDocumento: tipoDeDocumentoId }),
                }).returning();

                nuevanVentaCreada = nuevaVenta[0].id;

                productosResolves.map(async (prod) => {
                    if (prod.stock < prod.cantidad) return { ok: false, msg: `No hay stock suficiente, su stock es de: ${prod.stock} unidades` };

                    const productoInKardex = await tx.query.kardex.findFirst({
                        where: (kardex, { eq }) => eq(kardex.productId, prod.id)
                    });

                    if (!productoInKardex) {
                        // TODO: crear el kardex
                        await tx.insert(kardex).values({
                            productId: prod.id,
                            quantity: prod.cantidad,
                            precio: prod.precioTurista as number,
                            valance: prod.cantidad,
                            type: 'OUT',
                            reference: nuevoComprobante[0].numero,
                        });

                    } else {
                        await tx.insert(kardex).values({
                            productId: prod.id,
                            quantity: prod.cantidad,
                            precio: prod.precioTurista as number,
                            valance: productoInKardex.quantity + prod.cantidad,
                            type: 'OUT',
                            reference: nuevoComprobante[0].numero,
                        });
                    }

                    await tx.update(producto).set({
                        stock: prod.stock - prod.cantidad,
                    }).where(eq(producto.id, prod.id));

                    await tx.insert(productoVenta).values({
                        cantidad: prod.cantidad,
                        precio: prod.precioTurista || prod.precioVenta || prod.precioPersonal || 0,
                        productoId: prod.id,
                        createdAt: new Date(),
                        createdByUserId: userId,
                        ventaId: nuevaVenta[0].id,
                    });
                });

                return { ok: true, msg: 'Todo bien' }
            });

            if (response.ok) {
                return { ok: true, msg: 'Venta creada correctamente', data: { id: nuevanVentaCreada } };
            } else {
                return { ok: false, msg: 'No se pudo crear la venta' }
            }
        } catch (e) {
            console.log(e);
            return { ok: false, msg: 'Error al crear la venta' };
        }
    })
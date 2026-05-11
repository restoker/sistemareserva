'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { compras, egreso, kardex, producto, productoCompra } from "@/server/schema";
import { compraSchema } from "@/types/compra-schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";

export const compraAction = actionClient
    .inputSchema(compraSchema)
    .action(async ({ parsedInput: { id, monto, numeroComprobante, isACredito, numeroDiasCredito, fechaComprobante, idProveedor, cajaId, idsProductos, comprobanteId } }) => {

        // console.log(numeroComprobante);
        // console.log(idsProductos);
        // return { ok: true, msg: 'Todo bien' };
        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'No tiene permisos para realizar este tipo de operaciones' };

            const cajaExiste = await db.query.caja.findFirst({
                where: (caja, { eq }) => eq(caja.id, cajaId)
            });
            if (!cajaExiste) return { ok: false, msg: 'La caja no existe' };

            const proveedorExiste = await db.query.proveedores.findFirst({
                where: (proveedores, { eq }) => eq(proveedores.id, idProveedor)
            });

            if (!proveedorExiste) return { ok: false, msg: 'El proveedor no existe' };

            const comprobanteExiste = await db.query.tipoComprobantePago.findFirst({
                where: (tipoComprobantePago, { eq }) => eq(tipoComprobantePago.id, Number(comprobanteId))
            });

            if (!comprobanteExiste) return { ok: false, msg: 'El comprobante no existe' };

            let efectivoCaja = 0;

            // TODO: Calcular el monto en efectivo actual de la caja
            const ventas = await db.query.venta.findMany({
                where: (venta, { eq, and }) => and(eq(venta.cajaId, cajaExiste.id), eq(venta.isTemporal, false)),
                with: {
                    tipoDePago: {
                        columns: {
                            nombre: true,
                            id: true,
                        }
                    },
                    comprobantePago: {
                        columns: {
                            monto: true,
                        },
                        with: {
                            tipoComprobantePago: {
                                columns: {
                                    nombre: true,
                                    serie: true,
                                }
                            }
                        }
                    },
                    productoVenta: {
                        columns: {
                            precio: true,
                            cantidad: true,
                        }
                    },
                    user: {

                    }
                }
            })
            const alquileres = await db.query.habitacionAlquiler.findMany({
                where: (habitacionAlquiler, { eq }) => eq(habitacionAlquiler.cajaId, cajaExiste.id),
                with: {
                    tipoPago: {
                        columns: {
                            id: true,
                            nombre: true,
                        }
                    }
                }
            });

            const otrosIngresos = await db.query.ingreso.findMany({
                where: (ingreso, { eq, and }) => and(eq(ingreso.cajaId, cajaExiste.id), eq(ingreso.otros, true)),
                with: {
                    tipoPago: {
                        columns: {
                            id: true,
                            nombre: true,
                        }
                    }
                }
            });

            const ingresosNormales = await db.query.ingreso.findMany({
                where: (ingreso, { eq, and }) => and(eq(ingreso.cajaId, cajaExiste.id), eq(ingreso.otros, false)),
                with: {
                    tipoPago: {
                        columns: {
                            id: true,
                            nombre: true,
                        }
                    }
                }
            });

            const egresosCaja = await db.query.egreso.findMany({
                where: (egreso, { eq }) => eq(egreso.cajaId, cajaExiste.id),
            });

            for (const venta of ventas) {
                if (venta.tipoDePago.nombre === 'Efectivo') {
                    efectivoCaja += venta.comprobantePago.monto;
                }
            }

            for (const alquiler of alquileres) {
                if (alquiler.tipoPago.nombre === 'Efectivo') {
                    efectivoCaja += alquiler.recivio;
                }
            }

            for (const ingreso of otrosIngresos) {
                if (ingreso.tipoPago.nombre === 'Efectivo') {
                    efectivoCaja += ingreso.monto;
                }
            }

            for (const ingreso of ingresosNormales) {
                if (ingreso.tipoPago.nombre === 'Efectivo') {
                    efectivoCaja += ingreso.monto;
                }
            }

            for (const egreso of egresosCaja) {
                efectivoCaja -= egreso.monto;
            }

            // if (id) {
            //     // TODO: pagar la compra a credito
            //     await db.update(compras).set({
            //         monto: monto,
            //         cajaId: cajaExiste.id,
            //     }).returning();
            //     // crear egreso en la caja
            //     await db.insert(egreso).values({
            //         cajaId: cajaExiste.id,
            //         monto: monto,
            //         descripcion: 'Pago de compra a crédito',
            //         createdByUserId: session.user.id,
            //         estado: 'activo',
            //     });
            //     return { ok: true, msg: 'Compra actualizada correctamente' };
            // }

            const response = await db.transaction(async (tx) => {
                let total = 0;

                if (isACredito) {
                    // TODO: crear la compra
                    // actualizar el stock del producto y el precio del costo
                    for (const prodct of idsProductos!) {
                        // verficar si el producto existe
                        const productoExiste = await tx.query.producto.findFirst({
                            where: (producto, { eq }) => eq(producto.id, prodct.productoId)
                        });

                        if (!productoExiste) {
                            tx.rollback();
                            return false;
                        }
                        const productoInKardex = await tx.query.kardex.findFirst({
                            where: (kardex, { eq }) => eq(kardex.productId, productoExiste.id)
                        });

                        if (!productoInKardex) {
                            // TODO: crear el kardex
                            await tx.insert(kardex).values({
                                productId: productoExiste.id,
                                quantity: prodct.cantidad,
                                precio: prodct.precioCompra,
                                valance: prodct.cantidad,
                                type: 'IN',
                                reference: numeroComprobante,
                            });
                        } else {
                            await tx.insert(kardex).values({
                                productId: productoExiste.id,
                                quantity: prodct.cantidad,
                                precio: prodct.precioCompra,
                                valance: productoInKardex.quantity + prodct.cantidad,
                                type: 'IN',
                                reference: numeroComprobante,
                            });
                        }

                        total += (prodct.cantidad * prodct.precioCompra);
                        await tx.update(producto).set({
                            stock: productoExiste.stock + prodct.cantidad,
                            precioCompra: prodct.precioCompra,
                        }).where(eq(producto.id, prodct.productoId));
                    }

                    // TODO: crear la compra
                    const nuevaCompra = await tx.insert(compras).values({
                        monto: total,
                        numeroComprobante: numeroComprobante,
                        isACredito: isACredito,
                        numeroDiasCredito: numeroDiasCredito,
                        fechaComprobante: fechaComprobante,
                        userId: session.user.id,
                        proveedor: proveedorExiste.id,
                        cajaId: cajaExiste.id,
                        tipoComprobantePagoId: comprobanteExiste.id,
                    }).returning();

                    for await (const prodct of idsProductos!) {

                        // TODO: crear la compra detalle
                        await tx.insert(productoCompra).values({
                            productoId: prodct.productoId,
                            compraId: nuevaCompra[0].id,
                            cantidad: prodct.cantidad,
                            precioCompra: prodct.precioCompra,
                        });
                    }

                    // crear egreso
                    // await tx.insert(egreso).values({
                    //     monto: total,
                    //     descripcion: 'Compra de productos',
                    //     createdByUserId: session.user.id,
                    //     cajaId: cajaExiste.id,
                    //     motivo: 'compras',
                    //     tipoDocumento: comprobanteExiste.nombre as 'ticket' | 'boleta' | 'factura' | 'recivo-honorario',
                    //     numero: numeroComprobante,
                    // });

                    return true;

                } else {

                    for (const prodct of idsProductos!) {
                        // verficar si el producto existe
                        const productoExiste = await tx.query.producto.findFirst({
                            where: (producto, { eq }) => eq(producto.id, prodct.productoId)
                        });

                        if (!productoExiste) {
                            tx.rollback();
                            return { ok: false, msg: 'Producto no encontrado' };
                        }

                        const productoInKardex = await tx.query.kardex.findFirst({
                            where: (kardex, { eq }) => eq(kardex.productId, productoExiste.id)
                        });

                        if (!productoInKardex) {
                            // TODO: crear el kardex
                            await tx.insert(kardex).values({
                                productId: productoExiste.id,
                                quantity: prodct.cantidad,
                                precio: prodct.precioCompra,
                                valance: prodct.cantidad,
                                type: 'IN',
                                reference: numeroComprobante,
                            });
                        } else {

                            await tx.insert(kardex).values({
                                productId: productoExiste.id,
                                quantity: prodct.cantidad,
                                precio: prodct.precioCompra,
                                valance: productoInKardex.quantity + prodct.cantidad,
                                type: 'IN',
                                reference: numeroComprobante,
                            });
                        }

                        total += (prodct.cantidad * prodct.precioCompra);
                        // TODO: actualizar el stock del producto
                        await tx.update(producto).set({
                            stock: productoExiste.stock + prodct.cantidad,
                            precioTurista: prodct.precioCompra,
                        }).where(eq(producto.id, prodct.productoId));
                    }

                    if (total > efectivoCaja) {
                        tx.rollback();
                        return { ok: false, msg: 'El total a pagar es mayor al efectivo en caja' };
                    }

                    // TODO: crear la compra
                    const nuevaCompra = await tx.insert(compras).values({
                        monto: total,
                        numeroComprobante: numeroComprobante,
                        isACredito: false,
                        fechaComprobante: fechaComprobante,
                        userId: session.user.id,
                        proveedor: proveedorExiste.id,
                        cajaId: cajaExiste.id,
                        tipoComprobantePagoId: comprobanteExiste.id,
                    }).returning();

                    for await (const prodct of idsProductos!) {
                        // TODO: crear la compra detalle
                        await tx.insert(productoCompra).values({
                            productoId: prodct.productoId,
                            compraId: nuevaCompra[0].id,
                            cantidad: prodct.cantidad,
                            precioCompra: prodct.precioCompra,
                        });
                    }

                    // crear egreso
                    await tx.insert(egreso).values({
                        monto: total,
                        descripcion: 'Compra de productos',
                        createdByUserId: session.user.id,
                        cajaId: cajaExiste.id,
                        motivo: 'compras',
                        tipoDocumento: comprobanteExiste.nombre.toLowerCase() as 'ticket' | 'boleta' | 'factura' | 'recivo-honorario',
                        numero: numeroComprobante,
                    });

                    return true;
                }
            });

            return response ? { ok: true, msg: 'Compra creada correctamente' } : { ok: false, msg: 'No se pudo realizar la operación' };

        } catch (e) {
            console.log(e);
            return { ok: false, msg: 'No se pudo realizar la operación' }
        }
    })
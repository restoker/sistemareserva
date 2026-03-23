'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { estadia } from "@/server/schema";
import { checkoutSchema } from "@/types/checkout-schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import z from "zod";

export const checkoutHospedajeAction = actionClient
    .inputSchema(checkoutSchema)
    .action(async ({ parsedInput: { extras, monto, metodoPagoId, nombreCompleto, numeroDocumento, telefono, tipoDocumentoId, direccion, discount, roomId, isRoom, tipoComprobanteId } }) => {
        // console.log({ extras, monto, metodoPagoId, nombreCompleto, numeroDocumento, telefono, tipoDocumentoId, direccion, discount, roomId });
        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'No puede realizar esta operación' };
            const userId = session.user.id;
            const cajaExiste = await db.query.caja.findFirst({
                where: (caja, { eq }) => eq(caja.estado, 'abierto'),
            });

            if (!cajaExiste) return { ok: false, mag: 'No hay ninguna caja abierta' };
            // verificar si la habitacion existe
            const habitacionExiste = await db.query.habitacion.findFirst({
                where: (habitacion, { eq }) => eq(habitacion.id, roomId!)
            });

            if (!habitacionExiste) return { ok: false, msg: 'La habitacion no existe' };

            const comprobanteExiste = await db.query.tipoComprobantePago.findFirst({
                where: (tipoComprobantePago, { eq }) => eq(tipoComprobantePago.id, Number(tipoComprobanteId))
            });

            if (!comprobanteExiste) return { ok: false, msg: 'El tipo de comprobante no existe' }

            // let extrasArray = [];
            if (extras.length > 0) {
                // const extrasPromise = extras.map(extra => {
                //     return db.query.adicional.findFirst({
                //         where: (adicional, { eq }) => eq(adicional.id, extra as string),
                //         columns: {
                //             id: true
                //         }
                //     })
                // });
                // const extrasArray = await Promise.all(extrasPromise);
                for await (const extra of extras) {
                    const ext = await db.query.adicional.findFirst({
                        where: (adicional, { eq }) => eq(adicional.id, extra as string),
                    });
                    if (!ext) return { ok: false, msg: 'Un adicional no existe' };
                    console.log(ext);
                }
            }

            if (isRoom) {
                //obtner los hospedajes de la habitacion
                const hospedajes = await db.query.estadia.findMany({
                    where: (estadia, { eq, and }) => and(eq(estadia.habitacionId, roomId as string), eq(estadia.checkOut, false)),
                });
                if (!hospedajes) return { ok: false, msg: 'Data corrupta en la base de datos' };
                if (hospedajes) {
                    // actualizar las estadias
                    for await (const hosp of hospedajes) {
                        await db.update(estadia).set({
                            checkOut: true,
                            estadoPago: 'pagado',
                            modifiedByUserId: userId,
                        }).where(eq(estadia.id, hosp.id));
                    }
                }

                // TODO: crear el recivo del pago
                // crear el ingreso
            }


            // TODO: Implement checkout hospedaje logic
            //TODO: cambiar el campo checkout de la estadia a true
            return { ok: true, msg: 'Hospedaje checkout correctamente' };
        } catch (e) {
            return { ok: false, msg: 'El checkout del hospedaje falló' }
        }
    })
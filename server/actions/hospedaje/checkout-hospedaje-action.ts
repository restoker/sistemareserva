'use server';

import db from "@/server";
import { checkoutSchema } from "@/types/checkout-schema";
import { actionClient } from "@/types/safe-action";
import z from "zod";

export const checkoutHospedajeAction = actionClient
    .inputSchema(checkoutSchema)
    .action(async ({ parsedInput: { extras, monto, metodoPagoId, nombreCompleto, numeroDocumento, telefono, tipoDocumentoId, direccion, discount, roomId } }) => {
        try {
            // verificar si la habitacion existe
            const habitacionExiste = await db.query.habitacion.findFirst({
                where: (habitacion, { eq }) => eq(habitacion.id, roomId!)
            });

            if (!habitacionExiste) return { ok: false, msg: 'La habitacion no existe' }
            //obtener estadias de la habitacion
            const estadiasHabitacion = await db.query.estadia.findMany({
                where: (estadias, { eq, and }) => and(eq(estadias.habitacionId, roomId as string), eq(estadias.checkOut, false))
            });



            // TODO: Implement checkout hospedaje logic
            //TODO: cambiar el campo checkout de la estadia a true
            return { ok: true, msg: 'Hospedaje checkout correctamente' };
        } catch (e) {
            return { ok: false, msg: 'El checkout del hospedaje falló' }
        }
    })
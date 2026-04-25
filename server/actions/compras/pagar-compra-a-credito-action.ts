'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { compras } from "@/server/schema";
import { PagoACreditoSchema } from "@/types/pago-a-credito-schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";

export const pagarCompraACreditoAction = actionClient
    .inputSchema(PagoACreditoSchema)
    .action(async ({ parsedInput: { id, tipoPagoId, monto, cajaId } }) => {
        // TODO: Implementar lógica para pagar compra a crédito
        try {
            const session = await auth();

            if (!session) return { ok: false, msg: 'No tiene permiso para esta opración' };

            // verificar si la caja existe
            const cajaExiste = await db.query.caja.findFirst({
                where: (caja, { eq }) => eq(caja.id, cajaId!)
            })

            if (!cajaExiste) return { ok: false, msg: 'Debe aperturar una caja para realizar esta operación' };


            const tipoDePagoExiste = await db.query.tipoPago.findFirst({
                where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoId)
            })

            if (!tipoDePagoExiste) return { ok: false, msg: 'El tipo de pago no existe' };

            const compraExiste = await db.query.compras.findFirst({
                where: (compras, { eq }) => eq(compras.id, id)
            })

            if (!compraExiste) return { ok: false, msg: 'La compra no existe' };

            if (compraExiste.isACredito === false) return { ok: false, msg: 'La compra ya fue pagada' };

            if (compraExiste.monto > monto!) return { ok: false, msg: 'El monto ingresado es menor al saldo pendiente' };

            // actualizar compra
            await db.update(compras).set({
                estado: 'pagado',
            }).where(eq(compras.id, id));

        } catch (e) {
            return { ok: false, msg: 'Error en el servidor' };
        }
    });
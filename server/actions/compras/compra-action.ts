'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { compraSchema } from "@/types/compra-schema";
import { actionClient } from "@/types/safe-action";

export const compraAction = actionClient
    .inputSchema(compraSchema)
    .action(async ({ parsedInput: { id, monto, numeroComprobante, isACredito, numeroDiasCredito, fechaComprobante, userId, idProveedor, cajaId, montoActualCaja, idsProductos } }) => {
        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'No tiene permisos para realizar este tipo de operaciones' };

            const cajaExiste = await db.query.caja.findFirst({
                where: (caja, { eq }) => eq(caja.id, cajaId)
            });
            if (!cajaExiste) return { ok: false, msg: 'La caja no existe' };

            if (id) {
                // TODO: actualizar el stock del producto


                return { ok: true, msg: 'Venta actualizada correctamente' };
            }
            if (!isACredito) {
                // TODO: crear la compra
                // actualizar el stock del producto y el precio del costo
                // 
                // Verificar el monto de la caja

                if (cajaExiste.montoApertura < Number(monto)) return { ok: false, msg: 'El monto de la caja es insuficiente' };



            }



        } catch (e) {
            return { ok: false, msg: 'No se pudo realizar la operación' }
        }
    })
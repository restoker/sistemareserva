'use server';

import db from "@/server";
import { proveedores } from "@/server/schema";
import { nuevoProveedorSchema } from "@/types/crear-provedor-schema";
import { actionClient } from "@/types/safe-action";

export const agregarProveedorAction = actionClient
    .inputSchema(nuevoProveedorSchema)
    .action(async ({ parsedInput: { id, tipoDocumentoId, nombre, numeroDocumento, direccion, razonSocial, telefono, email } }) => {
        try {
            if (id) {

            }

            // verificar si el proveedor ya existe
            const proveedor = await db.query.proveedores.findFirst({
                where: (proveedores, { eq, or }) => eq(proveedores.nombre, nombre.toLowerCase())
            })
            if (proveedor) return { ok: false, msg: 'El proveedor ya existe' };

            const newProviderr = await db.insert(proveedores).values({
                nombre,
                ...(tipoDocumentoId && { tipoDocumentoId }),
                ...(numeroDocumento && { numeroDocumento }),
                ...(direccion && { direccion }),
                ...(razonSocial && { razonSocial }),
                ...(telefono && { telefono }),
                ...(email && { email })
            })

            return { ok: true, msg: 'Proveedor agregado correctamente' }
        } catch (e) {
            return { ok: false, msg: 'Error al agregar el proveedor' }
        }
    })

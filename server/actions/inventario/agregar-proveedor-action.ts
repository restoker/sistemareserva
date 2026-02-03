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
                const proveedor = await db.query.proveedores.findFirst({
                    where: (proveedores, { eq }) => eq(proveedores.id, id)
                });
                if (!proveedor) return { ok: false, msg: 'El proveedor no existe' };
                await db.update(proveedores).set({
                    ...(nombre && { nombre }),
                    ...(tipoDocumentoId && { tipoDocumentoId }),
                    ...(numeroDocumento && { numeroDocumento }),
                    ...(direccion && { direccion }),
                    ...(razonSocial && { razonSocial }),
                    ...(telefono && { telefono }),
                    ...(email && { email })
                });
                return { ok: true, msg: 'Proveedor actualizado correctamente' }
            }

            // verificar si el proveedor ya existe
            const proveedor = await db.query.proveedores.findFirst({
                where: (proveedores, { eq }) => eq(proveedores.nombre, nombre.toLowerCase())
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

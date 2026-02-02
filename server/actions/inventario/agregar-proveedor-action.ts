'use server';

import { nuevoProveedorSchema } from "@/types/crear-provedor-schema";
import { actionClient } from "@/types/safe-action";

export const agregarProveedorAction = actionClient
    .inputSchema(nuevoProveedorSchema)
    .action(async ({ parsedInput: { tipoDocumentoId, nombre, numeroDocumento, direccion, razonSocial, telefono, email } }) => {
        console.log({ tipoDocumentoId, nombre, numeroDocumento, direccion, razonSocial, telefono, email });
    })

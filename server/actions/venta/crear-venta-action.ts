'use server';

import { actionClient } from "@/types/safe-action";
import { crearVentaSchema } from "@/types/crear-venta-schema";

export const crearVentaAction = actionClient
    .inputSchema(crearVentaSchema)
    .action(async ({ parsedInput: { order, lugarId, tipocliente } }) => {

    });
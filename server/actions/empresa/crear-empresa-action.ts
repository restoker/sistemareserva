'use server';

import { crearEmpresaSchema } from "@/types/crear-empresa-schema";
import { actionClient } from "@/types/safe-action";

export const crearEmpresaAction = actionClient
    .inputSchema(crearEmpresaSchema)
    .action(async () => {

    })
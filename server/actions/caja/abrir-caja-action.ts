'use server';

import { abrirCajaSchema } from "@/types/abrir-caja-schema";
import { actionClient } from "@/types/safe-action";
import { z } from "zod";

export const abrirCajaAction = actionClient
    .inputSchema(abrirCajaSchema)
    .action(async ({ parsedInput: { fecha, montoInicial } }) => {
        try {

        } catch (error) {

        }
    })
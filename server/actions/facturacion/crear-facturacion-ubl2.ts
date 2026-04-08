'use server';

import { actionClient } from "@/types/safe-action";
import z from "zod";

export const crearFacturacion = actionClient
    .inputSchema(z.object({

    }))
    .action(async ({ }) => {

    })
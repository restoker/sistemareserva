'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { empresa } from "@/server/schema";
import { crearEmpresaSchema } from "@/types/crear-empresa-schema";
import { actionClient } from "@/types/safe-action";

export const crearEmpresaAction = actionClient
    .inputSchema(crearEmpresaSchema)
    .action(async ({ parsedInput: { id, nombre, ruc, razonSocial, direccion, telefono, igv, ciudad, usuarioSol, claveSol, passwordCertificadoDigital, produccion, color, rubro, logo, email, isActive } }) => {
        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'No se pudo registrar la empresa' };
            const user = session?.user;

            if (user?.role !== 'admin') return { ok: false, msg: 'No puede registrar la empresa' };

            if (id) {
                //actualizar la empresa
                // verificar si la empresa existe
                const empresa = await db.query.empresa.findFirst({ where: (empresa, { eq }) => eq(empresa.id, id) });
                if (!empresa) return { ok: false, msg: 'No se pudo actualizar la empresa' };
            }
            // crear la empresa
            // verificar si el ruc y la razon social ya existen
            const empresaExistente = await db.query.empresa.findFirst({ where: (empresa, { eq, or }) => eq(empresa.direccion, direccion) });
            if (empresaExistente) return { ok: false, msg: 'La dirección de la empresa ya existe' };

            await db.insert(empresa).values({
                direccion,
                ciudad,
                nombre,
                telefono,
                ruc,
                razonSocial,
                igv,

            })
            //verificar si la empresa existe
        } catch (e) {
            return { ok: false, msg: 'No se pudo registrar la empresa' };
        }
    })
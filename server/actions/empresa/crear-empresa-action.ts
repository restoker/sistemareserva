'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { empresa } from "@/server/schema";
import { crearEmpresaSchema } from "@/types/crear-empresa-schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { v2 as cloudinary } from 'cloudinary';
import { extractPublicId } from 'cloudinary-build-url';
cloudinary.config(process.env.CLOUDINARY_URL ?? '');

export const crearEmpresaAction = actionClient
    .inputSchema(crearEmpresaSchema)
    .action(async ({ parsedInput: { id, nombre, ruc, razonSocial, direccion, telefono, igv, ciudad, usuarioSol, claveSol, passwordCertificadoDigital, produccion, color, rubro, logo, email, isActive } }) => {
        console.log(logo);
        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'No se pudo registrar la empresa' };
            const user = session?.user;
            if (user.role !== 'admin' && user.role !== 'superadmin') return { ok: false, msg: 'No puede registrar la empresa' };
            // if (user?.role !== 'admin'||user?.role !== 'superadmin') return { ok: false, msg: 'No puede registrar la empresa' };

            if (id) {
                //actualizar la empresa
                // verificar si la empresa existe
                const empresaExistente = await db.query.empresa.findFirst({ where: (empresa, { eq }) => eq(empresa.id, id) });
                if (!empresaExistente) return { ok: false, msg: 'No se pudo actualizar la empresa' };

                let urlImage;
                let publicIdImage;
                if (logo) {
                    if (empresaExistente.logo) {
                        publicIdImage = extractPublicId(empresaExistente.logo);
                        await cloudinary.uploader.destroy(publicIdImage);
                    }
                    urlImage = await uploadImage(logo);
                    if (!urlImage) return { ok: false, msg: 'Error al actualizar la imagen' };
                }

                await db.update(empresa).set({
                    ...(direccion && { direccion: direccion.toLowerCase() }),
                    ...(ciudad && { ciudad: ciudad.toLowerCase() }),
                    ...(nombre && { nombre: nombre.toLowerCase() }),
                    ...(telefono && { telefono }),
                    ...(ruc && { ruc }),
                    ...(razonSocial && { razonSocial }),
                    ...(igv && { igv }),
                    ...(email && { email: email.toLowerCase() }),
                    ...(usuarioSol && { usuarioSol }),
                    ...(claveSol && { claveSol }),
                    ...(logo && { logo: urlImage }),
                    ...(rubro && { rubro }),
                    ...(color && { color }),
                    ...(produccion && { produccion: produccion.toLowerCase() === 'desarrollo' ? false : true }),
                    ...(isActive && { isActive }),
                    ...(passwordCertificadoDigital && { passwordCertificadoDigital }),
                }).where(eq(empresa.id, id));
                revalidatePath('/dashboard/empresa');
                return { ok: true, msg: 'Empresa actualizada correctamente' };
            }
            // crear la empresa
            // verificar si el ruc y la razon social ya existen
            const empresaExistente = await db.query.empresa.findFirst({ where: (empresa, { eq }) => eq(empresa.direccion, direccion) });
            if (empresaExistente) return { ok: false, msg: 'La dirección de la empresa ya existe' };
            let urlImage;
            if (logo) {
                urlImage = await uploadImage(logo);
                if (!urlImage) return { ok: false, msg: 'Error al subir la imagen' };
            }

            await db.insert(empresa).values({
                direccion: direccion.toLowerCase(),
                ciudad: ciudad.toLowerCase(),
                nombre: nombre.toLowerCase(),
                telefono,
                ruc,
                razonSocial,
                igv,
                email: email.toLowerCase(),
                ...(usuarioSol && { usuarioSol }),
                ...(claveSol && { claveSol }),
                ...(logo && { logo: urlImage }),
                ...(rubro && { rubro }),
                ...(color && { color }),
                ...(produccion && { produccion: produccion.toLowerCase() === 'desarrollo' ? false : true }),
                ...(isActive && { isActive }),
                ...(passwordCertificadoDigital && { passwordCertificadoDigital }),
            });

            revalidatePath('/dashboard/empresa');
            return { ok: true, msg: 'Empresa creada correctamente' };
        } catch (e) {
            console.log(e);
            return { ok: false, msg: 'No se pudo registrar la empresa' };
        }
    });


const uploadImage = async (image: File) => {
    try {
        const buffer = await image.arrayBuffer();
        const base64Image = Buffer.from(buffer).toString('base64');
        const result = await cloudinary.uploader.upload(`data:${image.type};base64,${base64Image}`);
        // const result = await cloudinary.uploader.upload(`data:${image.type};base64,${image}`);
        console.log(result);
        // return null;
        return result.secure_url;
    } catch (e) {
        // console.log(e);
        return null;
    }
}
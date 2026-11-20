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

/**
 * Helper para verificar si el input contiene un archivo real y válido (File o FileList).
 * Diferencia un FileList vacío o un valor no modificado de un nuevo archivo File con tamaño > 0 bytes.
 * 
 * @param input Objeto recibido en el formulario (FileList, File[] o File)
 * @returns El objeto File si se seleccionó un archivo válido, o null si no cambió
 */
const getFileFromInput = (input: unknown): File | null => {
    if (!input) return null;

    // Caso A: El input proviene de un FileList o arreglo de archivos
    if (typeof input === 'object' && 'length' in input && (input as { length: number }).length > 0) {
        const file = (input as unknown as File[])[0];
        // Comprobamos que sea un objeto File real y que su tamaño sea mayor a 0 bytes
        if (file && typeof file === 'object' && 'size' in file && file.size > 0) {
            return file;
        }
    }

    // Caso B: El input es una instancia directa de File o Blob con tamaño > 0
    if (typeof input === 'object' && 'size' in input && typeof (input as { size: number }).size === 'number') {
        const file = input as File;
        if (file.size > 0) {
            return file;
        }
    }

    // Si no contiene archivos o es un FileList vacío (longitud 0), el archivo no cambió
    return null;
};

export const crearEmpresaAction = actionClient
    .inputSchema(crearEmpresaSchema)
    .action(async ({ parsedInput: { id, nombre, ruc, razonSocial, direccion, telefono, igv, ciudad, usuarioSol, haveCert, claveSol, passwordCertificadoDigital, certificado, clienteId, clienteSecret, ubigeo, departamento, provincia, distrito, produccion, color, rubro, logo, email, isActive } }) => {
        // console.log({ logo });
        // return { ok: true, msg: 'Todo bien' };
        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'No se pudo registrar la empresa' };
            const user = session?.user;
            if (user.role !== 'admin' && user.role !== 'superadmin') return { ok: false, msg: 'No puede registrar la empresa' };

            if (id) {
                // actualizar la empresa
                // verificar si la empresa existe
                const empresaExistente = await db.query.empresa.findFirst({ where: (empresa, { eq }) => eq(empresa.id, id) });
                if (!empresaExistente) return { ok: false, msg: 'No se pudo actualizar la empresa' };

                let urlImage: string | undefined;

                // =========================================================================
                // CONTROL Y VERIFICACIÓN DE CAMBIO DE IMAGEN (LOGO)
                // =========================================================================
                // 1. Extraemos y comprobamos si se recibió un nuevo archivo de imagen
                const fileToUpload = getFileFromInput(logo);

                // Verificamos si la imagen cambió:
                // - Si fileToUpload tiene un File con size > 0: La imagen CAMBIÓ.
                // - Si fileToUpload es null (FileList vacío o undefined): La imagen NO CAMBIÓ.
                if (fileToUpload) {
                    console.log('[crearEmpresaAction] La imagen CAMBIÓ. Subiendo nuevo archivo:', {
                        nombre: fileToUpload.name,
                        tamaño: `${(fileToUpload.size / 1024).toFixed(2)} KB`,
                        tipo: fileToUpload.type,
                    });

                    // 2. Si la empresa ya tenía un logo en Cloudinary, eliminamos la imagen antigua
                    if (empresaExistente.logo) {
                        try {
                            const publicIdImage = extractPublicId(empresaExistente.logo);
                            if (publicIdImage) {
                                console.log('[crearEmpresaAction] Eliminando imagen anterior de Cloudinary:', publicIdImage);
                                await cloudinary.uploader.destroy(publicIdImage);
                            }
                        } catch (err) {
                            console.error('[crearEmpresaAction] Error al eliminar imagen anterior de Cloudinary:', err);
                        }
                    }

                    // 3. Subimos la nueva imagen a Cloudinary
                    const uploaded = await uploadImage(fileToUpload);
                    if (!uploaded) return { ok: false, msg: 'Error al actualizar la imagen' };
                    urlImage = uploaded;
                    // console.log('[crearEmpresaAction] Nueva imagen subida exitosamente:', urlImage);
                } else {
                    // 4. Caso contrario: La imagen NO cambió.
                    // Se pasa ese control, no se toca Cloudinary y no se actualiza la columna 'logo'
                    // console.log('[crearEmpresaAction] La imagen NO cambió. Se conserva el logo actual:', empresaExistente.logo || 'Sin logo previo');
                }
                // =========================================================================

                // =========================================================================
                // CONTROL Y VERIFICACIÓN DE CAMBIO DE CERTIFICADO DIGITAL (.PEM)
                // =========================================================================
                // 1. Verificamos si se seleccionó un nuevo archivo de certificado (.pem)
                const certFileToUpload = getFileFromInput(certificado);
                let nuevoCertificadoSubido = false;
                let pathCert: string | undefined;

                // Verificamos si el certificado cambió / se subió uno nuevo:
                // - Si certFileToUpload contiene un File válido: Se subió un NUEVO certificado.
                // - Si certFileToUpload es null: NO se seleccionó un nuevo certificado.
                if (certFileToUpload) {
                    // console.log('[crearEmpresaAction] Se detectó un NUEVO certificado digital (.pem). Enviando a la API externa:', {
                    //     nombre: certFileToUpload.name,
                    //     tamaño: `${(certFileToUpload.size / 1024).toFixed(2)} KB`,
                    // });

                    // 2. Enviamos el nuevo certificado a la API externa mediante fetch
                    const resCert = await enviarCertificadoApi(certFileToUpload, ruc || empresaExistente.ruc);
                    if (!resCert.ok) {
                        return { ok: false, msg: resCert.msg || 'Error al actualizar el certificado digital en la API externa' };
                    }
                    nuevoCertificadoSubido = true;
                    pathCert = resCert.data;
                    // console.log('[crearEmpresaAction] Certificado digital actualizado exitosamente en la API externa.');
                } else {
                    // 3. Caso contrario: NO se subió un nuevo certificado.
                    // Se pasa ese control, no se realiza ninguna petición fetch y no se modifica el certificado en la BD.
                    // console.log('[crearEmpresaAction] No se subió un nuevo certificado. Se conserva el certificado actual.');
                }
                // =========================================================================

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
                    // Solo actualiza la columna 'logo' si hubo una nueva imagen; de lo contrario no se modifica en la BD
                    ...(urlImage && { logo: urlImage }),
                    ...(rubro && { rubro }),
                    ...(color && { color }),
                    ...(produccion && { produccion: produccion.toLowerCase() === 'desarrollo' ? false : true }),
                    ...(isActive !== undefined && { isActive }),
                    ...(passwordCertificadoDigital && { passwordCertificadoDigital }),
                    // Solo actualiza 'haveCert' si se subió un nuevo certificado; caso contrario no se modifica en la BD
                    ...(nuevoCertificadoSubido && { haveCert: true }),
                    ...(pathCert && { pathCert }),
                    ...(clienteId !== undefined && { clienteId }),
                    ...(clienteSecret !== undefined && { clienteSecret }),
                    ...(ubigeo !== undefined && { ubigeo: ubigeo || null }),
                    ...(departamento !== undefined && { departamento: departamento || null }),
                    ...(provincia !== undefined && { provincia: provincia || null }),
                    ...(distrito !== undefined && { distrito: distrito || null }),
                }).where(eq(empresa.id, id));
                revalidatePath('/dashboard/empresa');
                return { ok: true, msg: 'Empresa actualizada correctamente' };
            }
            // crear la empresa
            // verificar si el ruc y la razon social ya existen
            const empresaExistente = await db.query.empresa.findFirst({ where: (empresa, { eq }) => eq(empresa.direccion, direccion) });
            if (empresaExistente) return { ok: false, msg: 'La dirección de la empresa ya existe' };

            let urlImage: string | undefined;
            // Verificamos si se adjuntó una imagen inicial al registrar la empresa
            const fileToUpload = getFileFromInput(logo);
            if (fileToUpload) {
                // console.log('[crearEmpresaAction] Subiendo logo para nueva empresa:', fileToUpload.name);
                const uploaded = await uploadImage(fileToUpload);
                if (!uploaded) return { ok: false, msg: 'Error al subir la imagen' };
                urlImage = uploaded;
            }

            // =========================================================================
            // CONTROL Y ENVÍO DE CERTIFICADO DIGITAL (.PEM) PARA NUEVA EMPRESA
            // =========================================================================
            let tieneCertificado = false;
            let pathCert: string | undefined;

            const certFileToUpload = getFileFromInput(certificado);

            // Verificamos si se subió un certificado al registrar la nueva empresa:
            // - Si certFileToUpload contiene un File: Se envía a la API externa mediante fetch.
            // - Si certFileToUpload es null: No se realiza fetch y se crea sin certificado.
            if (certFileToUpload) {
                // console.log('[crearEmpresaAction] Subiendo certificado digital para la nueva empresa:', {
                //     nombre: certFileToUpload.name,
                //     tamaño: `${(certFileToUpload.size / 1024).toFixed(2)} KB`,
                // });

                const resCert = await enviarCertificadoApi(certFileToUpload, ruc);
                if (!resCert.ok) {
                    return { ok: false, msg: resCert.msg || 'Error al subir el certificado digital a la API externa' };
                }
                pathCert = resCert.data;
                tieneCertificado = true;
                // console.log('[crearEmpresaAction] Certificado digital enviado exitosamente a la API externa.');
            } else {
                // Caso contrario: no se adjuntó certificado, no se realiza ninguna petición fetch
                // console.log('[crearEmpresaAction] No se adjuntó certificado digital para la nueva empresa.');
            }
            // =========================================================================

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
                ...(urlImage && { logo: urlImage }),
                ...(rubro && { rubro }),
                ...(color && { color }),
                ...(produccion && { produccion: produccion.toLowerCase() === 'desarrollo' ? false : true }),
                ...(isActive !== undefined && { isActive }),
                ...(passwordCertificadoDigital && { passwordCertificadoDigital }),
                ...(tieneCertificado && { haveCert: true }),
                ...(pathCert && { pathCert }),
                ...(clienteId && { clienteId }),
                ...(clienteSecret && { clienteSecret }),
                ...(ubigeo && { ubigeo }),
                ...(departamento && { departamento }),
                ...(provincia && { provincia }),
                ...(distrito && { distrito }),
            });

            revalidatePath('/dashboard/empresa');
            return { ok: true, msg: 'Empresa creada correctamente' };
        } catch (e) {
            // console.log(e);
            return { ok: false, msg: 'No se pudo registrar la empresa' };
        }
    });


const uploadImage = async (image: File) => {
    try {
        const buffer = await image.arrayBuffer();
        const base64Image = Buffer.from(buffer).toString('base64');
        const result = await cloudinary.uploader.upload(`data:image/png;base64,${base64Image}`);
        return result.secure_url;
    } catch (e) {
        return null;
    }
};

/**
 * Envía el archivo de certificado digital (.pem) a la API externa de facturación vía fetch.
 *
 * @param certFile Archivo File del certificado .pem
 * @param ruc RUC de la empresa para asociar el certificado en la API externa
 * @returns {Promise<{ ok: boolean; msg?: string }>}
 */
const enviarCertificadoApi = async (certFile: File, ruc?: string): Promise<{ ok: boolean; msg?: string; data?: string }> => {
    try {
        const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const apiUrl = rawApiUrl.replace(/\/+$/, '');
        const formData = new FormData();
        formData.append('certificado', certFile, certFile.name);
        if (ruc) {
            formData.append('ruc', ruc);
        }

        const response = await fetch(`${apiUrl}/api/invoice/certificate`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const errorText = await response.text().catch(() => '');
            // console.error(`[crearEmpresaAction] Error HTTP ${response.status} al enviar certificado a ${apiUrl}/api/send:`, errorText);
            return {
                ok: false,
                msg: `Error al subir el certificado a la API externa (HTTP ${response.status})`,
            };
        }

        const resp = await response.json();

        return { ok: true, msg: resp.msg || '', data: resp.data.path };
    } catch (error) {
        // console.error('[crearEmpresaAction] Error de conexión al enviar el certificado a la API externa:', error);
        return {
            ok: false,
            msg: 'No se pudo conectar con la API externa para subir el certificado digital',
        };
    }
};
'use server';

import db from "@/server";
import { temporalInfoHuesped, tokenHuesped } from "@/server/schema";
import { validateTokenHuesped } from "./tokens-action";
import { saveDocumentoAdjunto } from "@/lib/save-document";
import { eq, and } from "drizzle-orm";

export interface RegistrarHuespedTemporalInput {
    token: string;
    person?: number;
    roomId?: string;
    tipoHuesped: 'natural' | 'empresa';
    tipoDocumentoId: string;
    numeroDocumento: string;
    nombre?: string;
    apellidos?: string;
    apellido?: string;
    nombreCompleto?: string;
    edad?: number;
    genero?: 'M' | 'F' | 'O';
    pais: string;
    telefono: string;
    email?: string;
    direccion?: string;
    ciudad?: string;
    procedencia?: string;
    destino?: string;
    motivoViaje?: 'turismo' | 'negocios' | 'otro';
    medioTransporte?: string;
    documentoAdjunto?: string;
    firma: string;
    paisResidencia?: string;
}

export const registrarHuespedTemporalAction = async (input: RegistrarHuespedTemporalInput) => {
    try {
        const {
            token,
            person,
            roomId: inputRoomId,
            numeroDocumento,
            nombre,
            apellidos,
            nombreCompleto,
            tipoDocumentoId,
            telefono,
            email = '',
            direccion = '',
            pais,
            ciudad = '',
            procedencia = '',
            destino = '',
            motivoViaje = 'turismo',
            medioTransporte = '',
            edad = 18,
            genero = 'M',
            firma,
            documentoAdjunto,
            paisResidencia,
        } = input;

        if (!token) {
            return { ok: false, msg: 'El token de verificación es obligatorio.' };
        }

        let nombreFinal = (nombre || '').trim();
        let apellidosFinal = (apellidos || '').trim();

        if (!nombreFinal && nombreCompleto) {
            const cleanName = nombreCompleto.trim();
            const parts = cleanName.split(/\s+/);
            nombreFinal = parts.length > 1 ? parts.slice(0, Math.ceil(parts.length / 2)).join(' ') : parts[0];
            apellidosFinal = parts.length > 1 ? parts.slice(Math.ceil(parts.length / 2)).join(' ') : parts[0];
        }

        if (!numeroDocumento || !nombreFinal || !apellidosFinal || !tipoDocumentoId || !telefono || !pais || !firma) {
            return { ok: false, msg: 'Por favor complete todos los campos obligatorios (nombres, apellidos, documento, teléfono, país y firma).' };
        }

        const validTokenResult = await validateTokenHuesped(token);
        if (!validTokenResult.ok || !validTokenResult.data) {
            return { ok: false, msg: validTokenResult.msg || 'Token inválido o expirado.' };
        }

        const tokenData = validTokenResult.data;

        // Validar si el token está activo
        if (tokenData.isActive === false) {
            return { ok: false, msg: 'Este enlace de registro ya no se encuentra activo o ha sido completado.' };
        }

        const roomId = inputRoomId || tokenData.roomId;
        if (inputRoomId && tokenData.roomId && inputRoomId !== tokenData.roomId) {
            return { ok: false, msg: 'La habitación no coincide con el token de registro.' };
        }
        const paisResidenciaFinal = (paisResidencia || pais).trim();
        const maxPersonas = Number(tokenData.maxPersonas) || 1;
        const currentContador = Number(tokenData.contador) || 0;
        const personNum = person ? Number(person) : 1;
        const tokenId = tokenData.id;

        // 1. Validar que el número de persona sea coherente con el máximo de personas permitido
        if (personNum < 1 || personNum > maxPersonas) {
            return {
                ok: false,
                msg: `El número de persona (${personNum}) no es válido. El límite máximo para esta habitación es de ${maxPersonas} ${maxPersonas === 1 ? 'huésped' : 'huéspedes'}.`,
            };
        }

        // Verificar si ya existe registro temporal para esta persona en la habitación o por documento
        const existingRecord = await db.query.temporalInfoHuesped.findFirst({
            where: (t, { eq, and, or }) => and(
                roomId ? eq(t.roomId, roomId) : undefined,
                or(
                    eq(t.numeroPersona, personNum),
                    eq(t.numeroDocumento, numeroDocumento)
                )
            ),
        });

        // 2. Si es un NUEVO registro, validar que no se exceda el límite máximo de personas en tokenHuesped
        if (!existingRecord) {
            if (currentContador >= maxPersonas) {
                return {
                    ok: false,
                    msg: `No se pueden registrar más huéspedes. Se ha alcanzado el límite máximo de ${maxPersonas} ${maxPersonas === 1 ? 'persona' : 'personas'} para esta habitación.`,
                };
            }

            // Validar también la cantidad de registros temporales activos ya guardados para esta habitación
            if (roomId) {
                const registeredCount = (
                    await db.query.temporalInfoHuesped.findMany({
                        where: (t, { eq, and }) => and(
                            eq(t.roomId, roomId),
                            eq(t.isActive, true)
                        ),
                    })
                ).length;

                if (registeredCount >= maxPersonas) {
                    return {
                        ok: false,
                        msg: `No se pueden registrar más huéspedes. Ya existen ${registeredCount} de ${maxPersonas} huéspedes registrados para esta habitación.`,
                    };
                }
            }
        }

        // Procesar y guardar documento adjunto si existe
        let docPath: string | null = null;
        if (documentoAdjunto) {
            docPath = await saveDocumentoAdjunto(documentoAdjunto, numeroDocumento);
        }

        // Procesar y guardar la firma digital
        let firmaPath: string | null = null;
        if (firma) {
            firmaPath = await saveDocumentoAdjunto(firma, `firma_${numeroDocumento}`);
        }
        const firmaFinal = firmaPath || firma;

        if (existingRecord) {
            await db.update(temporalInfoHuesped).set({
                nombre: nombreFinal,
                apellidos: apellidosFinal,
                numeroDocumento,
                tipoDocumentoId,
                telefono,
                email,
                direccion,
                pais,
                paisResidencia: paisResidenciaFinal,
                ciudad,
                procedencia,
                destino,
                motivoViaje,
                medioTransporte,
                numeroPersona: personNum,
                tokenId,
                edad: Number(edad) || 18,
                genero,
                firma: firmaFinal,
                firmaRecepcionista: 'REGISTRADO_DIGITAL',
                ...(docPath && { documentoAdjunto: docPath }),
                createdAt: new Date(),
                isActive: true,
            }).where(eq(temporalInfoHuesped.id, existingRecord.id));

            // Si es actualización y el contador estaba en 0, lo aseguramos en al menos 1
            if (currentContador < 1) {
                await db.update(tokenHuesped).set({
                    contador: 1,
                }).where(eq(tokenHuesped.id, tokenData.id));
            }
        } else {
            await db.insert(temporalInfoHuesped).values({
                nombre: nombreFinal,
                apellidos: apellidosFinal,
                numeroDocumento,
                tipoDocumentoId,
                telefono,
                email,
                direccion,
                pais,
                paisResidencia: paisResidenciaFinal,
                ciudad,
                procedencia,
                destino,
                motivoViaje,
                medioTransporte,
                numeroPersona: personNum,
                tokenId,
                edad: Number(edad) || 18,
                genero,
                firma: firmaFinal,
                firmaRecepcionista: 'REGISTRADO_DIGITAL',
                roomId: roomId || null,
                documentoAdjunto: docPath || null,
                createdAt: new Date(),
                isActive: true,
            });

            // Incrementar contador en tokenHuesped, asegurando que no exceda el máximo de personas
            const nuevoContador = Math.min(currentContador + 1, maxPersonas);
            await db.update(tokenHuesped).set({
                contador: nuevoContador,
            }).where(eq(tokenHuesped.id, tokenData.id));
        }

        return {
            ok: true,
            msg: 'Registro completado satisfactoriamente. Sus datos y firma han sido guardados.',
        };
    } catch (error) {
        // console.error('Error al registrar huésped temporal:', error);
        return {
            ok: false,
            msg: 'Ocurrió un error en el servidor al registrar sus datos. Inténtelo nuevamente.',
        };
    }
};

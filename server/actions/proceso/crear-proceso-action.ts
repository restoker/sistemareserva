'use server';

import db from '@/server';
import { procesoScanner } from '@/server/schema';

interface DatosDni {
    nombre: string;
    apellidos: string;
    numeroDocumento: string;
    tipoDocumentoId: string;
    telefono: string | undefined;
    email: string | undefined;
    direccion: string | undefined;
    pais: string | undefined;
    edad: number | undefined;
    genero: string | 'F' | 'M' | undefined;
    firma: string;
    firmaRecepcionista: string;
}

export const crearProceso = async (datos: DatosDni) => {
    try {
        const procesoCreado = await db.insert(procesoScanner).values({
            correlativo: 1,
            isActive: true,
            nombre: '',
            apellidos: '',
            numeroDocumento: '',
            tipoDocumentoId: '',
            telefono: '',
            email: '',
            direccion: '',
            pais: '',
            edad: 0,
            genero: '',
            firma: '',
            firmaRecepcionista: '',
        }).returning();

        const id = procesoCreado[0].id;

        if (procesoCreado) {
            return {
                ok: true,
                msg: 'Proceso creado exitosamente, esperando información del DNI o RUC',
                id: id,
            };
        }
    } catch (error) {
        return {
            ok: false,
            msg: 'Error al crear proceso',
        };
    }
};
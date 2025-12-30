'use server';

import db from "..";

interface InfoDNI {
    nombresapellidos: string;
}

export const getInfoDNI = async (dni: string) => {
    try {
        const response = await fetch(`https://ww1.sunat.gob.pe/ol-ti-itfisdenreg/itfisdenreg.htm?accion=obtenerDatosDni&numDocumento=${dni}`);
        const data: InfoDNI = await response.json();
        const nombresApellidos = data.nombresapellidos;
        const normalizeData = nombresApellidos.split(',');
        const apellidos = normalizeData[0].trim();
        const nombres = normalizeData[1].trim();
        return { ok: true, msg: 'data obtenida correctamente', data: { nombres, apellidos } };
    } catch (e) {
        return { ok: false, msg: 'Revise su conexión a internet' };
    }
}

export const getInfoRUC = async (ruc: string) => {
    try {
        const response = await fetch(`https://www.dsgperutech.com/api-customer/v1/ruc/${ruc}`);
        // {"success":true,"result":{"ruc":"20564517659","name":"SOL DEL CUSCO PERU S.R.L.","address":"AV. TULLUMAYO NRO 872 ","status":"OK"}}
        const data = await response.json();
        if (!data.success) return { ok: false, msg: 'No se encontro el RUC' };
        // console.log(data);
        return { ok: true, msg: 'data obtenida correctamente', data: data.result };
    } catch (e) {
        return { ok: false, msg: 'Revise su conexión a internet' };
    }
}

export const getInfoUserFromDB = async (documento: string) => {
    try {
        const existe = await db.query.huesped.findFirst({
            where: (huesped, { eq }) => eq(huesped.numeroDocumento, documento),
        });

        if (!existe) {
            return { ok: false, msg: 'No se encontro el usuario' };
        }

        return { ok: true, msg: 'data obtenida correctamente', data: existe };
    } catch (e) {
        return { ok: false, msg: 'Revise su conexión a internet' };
    }
}
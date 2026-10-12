'use server';
import db from "..";

export const getReservaAction = async (id: string) => {
    try {
        const reserva = await db.query.reserva.findFirst({
            where: (reserva, { eq }) => eq(reserva.id, id),
            with: {
                habitacion: true,
                clienteReservante: true,
                recojo: true,
                comprobantePago: {
                    with: {
                        tipoComprobantePago: true,
                    }
                },
            }
        });
        if (!reserva) return { ok: false, msg: 'Reserva no encontrada' };
        return { ok: true, data: reserva };
    } catch (e) {
        return { ok: false, msg: 'Error al obtener la reserva' };
    }
}
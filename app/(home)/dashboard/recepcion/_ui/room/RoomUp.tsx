import db from "@/server";
import RoomDown from "./roomDown";
import { Habitacion, Producto, Reserva, TipoPago } from "@/interfaces";

interface IProps {
    roomId: string;
    reservadasHoy?: number[];
    reservasIdWithRoom?: { room: number; id: string }[];
    initialRoom?: any;
    initialProductos?: Producto[];
    initialTiposDePago?: TipoPago[];
    initialReserva?: any;
}

const RoomUp = async ({
    roomId,
    reservadasHoy,
    reservasIdWithRoom,
    initialRoom,
    initialProductos,
    initialTiposDePago,
    initialReserva,
}: IProps) => {
    const productos = initialProductos ?? (await db.query.producto.findMany({
        where: (producto, { eq }) => eq(producto.activo, true),
        with: {
            productoVenta: true,
            kardex: true,
        },
    }));

    const room = initialRoom ?? (await db.query.habitacion.findFirst({
        where: (habitacion, { eq }) => eq(habitacion.id, roomId),
        with: {
            tipoHabitacion: {
                columns: {
                    imagen: true,
                    nombre: true,
                },
            },
            amenitiesHabitacion: {
                with: {
                    amenities: {
                        columns: {
                            nombre: true,
                            imagen: true,
                        },
                    },
                },
                columns: {
                    amenitiesId: true,
                    habitacionId: true,
                    id: true,
                },
            },
            estadias: {
                where: (estadia, { eq }) => eq(estadia.checkOut, false),
                with: {
                    huespedes: {
                        columns: {
                            nombreCompleto: true,
                        },
                    },
                },
            },
        },
    }));

    const tiposDePago = initialTiposDePago ?? (await db.query.tipoPago.findMany());

    let reservaOfDay = initialReserva;
    if (reservaOfDay === undefined) {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);

        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);

        reservaOfDay = await db.query.reserva.findFirst({
            where: (reserva, { ne, and, eq, gte, lte }) =>
                and(
                    ne(reserva.estado, 'cancelado'),
                    ne(reserva.estado, 'tomado'),
                    eq(reserva.habitacionId, roomId),
                    gte(reserva.fechaEntrada, startOfToday),
                    lte(reserva.fechaEntrada, endOfToday)
                ),
            with: {
                clienteReservante: {
                    columns: {
                        nombreCompleto: true,
                    },
                },
                habitacion: {
                    columns: {
                        numero: true,
                    },
                },
            },
        });
    }

    return (
        <RoomDown
            tiposDePago={tiposDePago}
            productos={productos}
            room={room!}
            reserva={reservaOfDay || ({} as Reserva)}
            reservadasHoy={reservadasHoy}
            reservasIdWithRoom={reservasIdWithRoom}
        />
    );
};

export default RoomUp;
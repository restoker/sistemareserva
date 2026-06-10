import db from "@/server";
import RoomDown from "./roomDown";
// import { notFound } from "next/navigation";
import { Reserva } from "@/interfaces";

interface IProps {
    roomId: string;
    reservadasHoy?: number[];
    reservasIdWithRoom?: { room: number, id: string }[];
}

const RoomUp = async ({ roomId, reservadasHoy, reservasIdWithRoom }: IProps) => {
    // console.log(reservadasHoy);
    const productos = await db.query.producto.findMany({
        where: (producto, { eq }) => eq(producto.activo, true),
        with: {
            productoVenta: true,
            kardex: true,
        }
    });

    const room = await db.query.habitacion.findFirst({
        where: (habitacion, { eq }) => eq(habitacion.id, roomId),
        with: {
            tipoHabitacion: {
                columns: {
                    imagen: true,
                    nombre: true,
                }
            },
            amenitiesHabitacion: {
                with: {
                    amenities: {
                        columns: {
                            nombre: true,
                            imagen: true,
                        }
                    }
                },
                columns: {
                    amenitiesId: true,
                    habitacionId: true,
                    id: true,
                }
            },
            estadias: {
                where: (estadia, { eq }) => eq(estadia.checkOut, false),
                with: {
                    huesped: {
                        columns: {
                            nombreCompleto: true,
                        }
                    }
                }
            }
        }
    });

    const tiposDePago = await db.query.tipoPago.findMany();

    // const reserva = await db.query.reserva.findMany({
    //     where: (reserva, { eq, and }) => and(eq(reserva.habitacionId, roomId), eq()),
    // });

    // reserva del dia

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);


    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    // const reservas = await db.query.reserva.findMany({
    //     where: (reserva, { ne, and, eq }) => and(ne(reserva.estado, 'cancelado'), ne(reserva.estado, 'tomado'), eq(reserva.habitacionId, roomId as string), and(eq(reserva.fechaEntrada, startOfToday), eq(reserva.fechaEntrada, endOfToday))),

    // });
    const reservaOfDay = await db.query.reserva.findFirst({
        where: (reserva, { ne, and, eq, gte, lte }) => and(ne(reserva.estado, 'cancelado'), ne(reserva.estado, 'tomado'), eq(reserva.habitacionId, roomId as string), and(gte(reserva.fechaEntrada, startOfToday), lte(reserva.fechaEntrada, endOfToday))),
        // where: (reserva, { eq, and, or }) => and(eq(reserva.habitacionId, roomId), or(eq(reserva.estado, 'confirmado-recojo'), eq(reserva.estado, 'confirmado-recojo'), eq(reserva.estado, 'confirmado')), eq(reserva.fechaEntrada, startOfToday)),
        with: {
            clienteReservante: {
                columns: {
                    nombreCompleto: true,
                }
            },
            habitacion: {
                columns: {
                    numero: true,
                }
            },
        }
    });

    console.log(reservaOfDay);

    // console.log(reservaOfDay);

    // if (!room) {
    //     notFound();
    // }

    // if ()
    // console.log(reservaOfDay);

    return (
        <div>
            <RoomDown
                tiposDePago={tiposDePago}
                productos={productos}
                room={room!}
                reserva={reservaOfDay || {} as Reserva}
                reservadasHoy={reservadasHoy}
                reservasIdWithRoom={reservasIdWithRoom}
            />
        </div>
    )
}

export default RoomUp
import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import FormReservation, { ReservaAux } from "../_ui/FormReservation";
import { Reserva } from "@/interfaces";
import { notFound, redirect } from "next/navigation";

export default async function EditReservationPage({ searchParams }: { searchParams: Promise<{ id: string, room: string }> }) {
    const { id, room } = await searchParams;
    const reservas = await db.query.reserva.findMany({
        where: (reserva, { eq, and, ne, or, isNull, notInArray }) =>
            and(
                ne(reserva.id, id),
                eq(reserva.habitacionId, room),
                or(isNull(reserva.estado), notInArray(reserva.estado, ['cancelado', 'tomado']))
            ),
        with: {
            clienteReservante: {
                columns: {
                    nombreCompleto: true,
                }
            }
        }
    });

    const habitaciones = await db.query.habitacion.findMany({
        with: {
            tipoHabitacion: {
                columns: {
                    imagen: true,
                    nombre: true,
                }
            },
            amenitiesHabitacion: {
                columns: {
                    amenitiesId: true,
                    habitacionId: true,
                    id: true,
                }
            },
            estadias: true,
        }
    });

    const empresaSearch = await db.query.empresa.findMany();


    const tiposDocumento = await db.query.tipoDocumento.findMany();
    const tiposPago = await db.query.tipoPago.findMany();
    const tiposComprobantePago = await db.query.tipoComprobantePago.findMany();
    const ocupacion = await db.query.estadia.findMany({
        where: (estadia, { eq, and }) => and(eq(estadia.habitacionId, room), eq(estadia.checkOut, false)),
    });
    let reserva: ReservaAux | undefined;
    if (id) {
        reserva = await db.query.reserva.findFirst({
            where: (reserva, { eq }) => eq(reserva.id, id),
            with: {
                comprobantePago: {
                    columns: {
                        id: true,
                        numero: true,
                        monto: true,
                        createdAt: true,
                    },
                    with: {
                        tipoComprobantePago: {
                            columns: {
                                nombre: true,
                                serie: true,
                            }
                        },
                    }
                },
                userReservante: {
                    columns: {
                        id: true,
                        name: true,
                        lastname: true,
                        username: true,
                    }
                },
                habitacion: {
                    columns: {
                        nombre: true,
                        numero: true,
                    }
                },
                tipoPago: {
                    columns: {
                        nombre: true,
                    }
                },
                clienteReservante: {
                    columns: {
                        nombreCompleto: true,
                        telefono: true,
                        numeroDocumento: true,
                        direccion: true,
                    }
                },
                recojo: {
                    columns: {
                        id: true,
                        hora: true,
                        isPaid: true,
                        isActive: true,
                        precio: true,
                    }
                }
            }
        });

        if (reserva) {
            const recojo = await db.query.recojo.findFirst({
                where: (recojo, { eq }) => eq(recojo.reservaId, id),
            });
            if (!recojo) {
                reserva!.recojoPagado = false;
            } else {
                if (recojo.isPaid) {
                    reserva!.recojoPagado = true;
                } else {
                    reserva!.recojoPagado = false;
                }
            }
        }
    }

    if (!reserva) {
        redirect('/dashboard/reservas');
    }
    // console.log(reserva);
    // console.log(idReserva);
    // console.log(room);
    return (
        <Dashboard theme="light">
            <div className="light-form w-full max-w-7xl mx-auto pb-8">
                <FormReservation
                    reservas={reservas}
                    tiposDocumento={tiposDocumento}
                    tiposPago={tiposPago}
                    habitaciones={habitaciones}
                    ocupacion={ocupacion}
                    empresa={empresaSearch[0]}
                    reserva={reserva}
                    roomId={room}
                    tiposComprobantePago={tiposComprobantePago}
                />
            </div>
        </Dashboard>
    )
}
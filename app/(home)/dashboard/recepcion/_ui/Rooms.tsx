// "use client";

// import React from "react";
import { cn } from "@heroui/react";
// import Room from "./Room";
import { Habitacion, Producto, TipoComprobante, TipoPago } from "@/interfaces";
import RoomUp from "./room/RoomUp";
// import { useState } from "react";
// import PlaceListItem from "./place-list-item";
const Rooms = ({
    rooms, className, reservadasHoy, reservasIdWithRoom, productos, tiposDePago, comprobantesPago
}: {
    rooms: Habitacion[];
    className?: string;
    reservadasHoy?: number[];
    reservasIdWithRoom?: { room: number, id: string }[];
    productos: Producto[];
    tiposDePago: TipoPago[];
    comprobantesPago: TipoComprobante[];
}) => {
    // console.log(rooms);
    // console.log({ reservadasHoy });
    // const [filterRooms, setFilterRooms] = useState(rooms);
    return (
        <div
            className={cn(
                "my-auto grid max-w-7xl grid-cols-1 gap-5 p-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
                className,
            )}
        >
            {rooms.map((room) => (
                // <PlaceListItem key={place.id} {...place} />
                // <Room
                //     key={room.id}
                //     room={room}
                //     reservadasHoy={reservadasHoy}
                //     reservasIdWithRoom={reservasIdWithRoom}
                //     productos={productos}
                //     tiposDePago={tiposDePago}
                //     comprobantesPago={comprobantesPago}
                // />
                <div
                    key={room.id}
                >
                    <RoomUp
                        roomId={room.id}
                        reservadasHoy={reservadasHoy}
                        reservasIdWithRoom={reservasIdWithRoom}
                    />
                </div>
            ))}
        </div>
    )
}

export default Rooms
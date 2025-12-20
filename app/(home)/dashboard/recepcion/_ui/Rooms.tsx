"use client";

// import React from "react";
import { cn } from "@heroui/react";
import places from "./places";
import Room from "./Room";
import { Habitacion } from "@/interfaces";
// import PlaceListItem from "./place-list-item";
const Rooms = ({ rooms, className }: { rooms: Habitacion[]; className?: string }) => {
    return (
        <div
            className={cn(
                "my-auto grid max-w-7xl grid-cols-1 gap-5 p-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
                className,
            )}
        >
            {rooms.map((room) => (
                // <PlaceListItem key={place.id} {...place} />
                <Room key={room.id} room={room} />
            ))}
        </div>
    )
}

export default Rooms
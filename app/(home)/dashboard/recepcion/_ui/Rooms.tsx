"use client";
"use client";

// import React from "react";
import { cn } from "@heroui/react";
import places from "./places";
import Room from "./Room";
// import PlaceListItem from "./place-list-item";

const Rooms = ({ className }: { className?: string }) => {
    return (
        <div
            className={cn(
                "my-auto grid max-w-7xl grid-cols-1 gap-5 p-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
                className,
            )}
        >
            {places.map((place) => (
                // <PlaceListItem key={place.id} {...place} />
                <Room key={place.id} place={place} />
            ))}
        </div>
    )
}

export default Rooms
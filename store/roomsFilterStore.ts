import { Habitacion } from "@/interfaces";
import { create } from "zustand";


interface FilterRoomsState {
    rooms: Habitacion[];
    currentRooms: Habitacion[];
    filterByType: (type: string) => void,
    filterByRangePrice: (price: number) => void,
    filterByCapacity: (capacity: number) => void,
    filterByAvailability: (availability: boolean) => void,
    clearFilters: () => void,
}

export const roomsFilterStore = create<FilterRoomsState>()((set) => ({
    rooms: [],
    currentRooms: [],
    filterByType: (type) => set(() => ({ currentRooms: [] })),
    filterByRangePrice: (price) => set(() => ({ currentRooms: [] })),
    filterByCapacity: (capacity) => set(() => ({ currentRooms: [] })),
    filterByAvailability: (availability) => set(() => ({ currentRooms: [] })),
    clearFilters: () => set(() => ({ currentRooms: [] })),
}))
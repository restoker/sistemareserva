import { create } from "zustand";

interface lodgingState {
    precio: number;
    currentIdRoom: string | undefined;
    setCurrentIdRoom: (room: string) => void;
    setPrecio: (precio: number) => void;
    cleanPrecio: () => void;
}

export const lodgingStore = create<lodgingState>((set) => ({
    precio: 0,
    currentIdRoom: undefined,
    setCurrentIdRoom: (room) => set(() => ({ currentIdRoom: room })),
    setPrecio: (precio) => set(() => ({ precio: precio })),
    cleanPrecio: () => set(() => ({ precio: 0 })),
}))
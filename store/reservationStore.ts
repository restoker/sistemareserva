import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface ReservationState {
    openForm: boolean;
    precio: number;
    setOpenForm: (open: boolean) => void;
    currentIdRoom: string | undefined;
    roomNumber: number;
    setCurrentIdRoom: (room: string) => void;
    setRoomNumber: (number: number) => void;
    cleanCurrentRoom: () => void;
    cleanRoomNumber: () => void;
    setPrecio: (precio: number) => void;
    cleanPrecio: () => void;
}

export const reservationStore = create<ReservationState>()(
    persist((set) => ({
        currentIdRoom: undefined,
        openForm: false,
        roomNumber: 0,
        precio: 0,
        setCurrentIdRoom: (room) => set(() => ({ currentIdRoom: room })),
        setRoomNumber: (number) => set(() => ({ roomNumber: number })),
        setOpenForm: (open) => set(() => ({ openForm: open })),
        setPrecio: (precio) => set(() => ({ precio: precio })),
        cleanCurrentRoom: () => set(() => ({ currentIdRoom: undefined })),
        cleanRoomNumber: () => set(() => ({ roomNumber: 0 })),
        cleanPrecio: () => set(() => ({ precio: 0 })),
    }),
        {
            name: 'reservation-storage',
            storage: createJSONStorage(() => sessionStorage),
        }
    )
)

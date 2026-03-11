import { create } from "zustand";

interface CajaState {
    isOpen: boolean;
    handleOpen: () => void;
    currentIdUser: string;
    handleUser: (idUser: string) => void;
}

export const cajaStore = create<CajaState>((set) => ({
    isOpen: false,
    currentIdUser: '',
    handleOpen: () => set((state) => ({ isOpen: !state.isOpen })),
    handleUser: (idUser) => set((state) => ({ currentIdUser: idUser })),
}))
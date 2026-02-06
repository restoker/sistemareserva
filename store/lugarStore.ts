import { create } from "zustand";

interface LugarState {
    open: boolean;
    lugarId: string | undefined;
    handleLugarId: (id: string) => void;
    handleOpen: (op: boolean) => void;
    clearLugarId: () => void;
}

export const lugarStore = create<LugarState>()((set) => ({
    open: false,
    lugarId: undefined,
    handleLugarId: (id) => set(() => ({ lugarId: id })),
    handleOpen: (op) => set(() => ({ open: op })),
    clearLugarId: () => set(() => ({ lugarId: undefined })),
}))
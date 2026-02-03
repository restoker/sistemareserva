import { create } from "zustand";

interface proveedorState {
    open: boolean;
    proveedorId: string | undefined;
    handleProveedorId: (id: string) => void;
    handleOpen: (op: boolean) => void;
    clearProveedorId: () => void;
}

export const proveedorStore = create<proveedorState>()((set) => ({
    open: false,
    proveedorId: undefined,
    handleProveedorId: (id) => set(() => ({ proveedorId: id })),
    handleOpen: (op) => set(() => ({ open: op })),
    clearProveedorId: () => set(() => ({ proveedorId: undefined })),
}))
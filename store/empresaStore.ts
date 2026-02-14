import { create } from "zustand";

interface empresaState {
    open: boolean;
    empresaId: string | undefined;
    handleEmpresaId: (id: string) => void;
    handleOpen: (op: boolean) => void;
    clearEmpresaId: () => void;
}

export const empresaStore = create<empresaState>()((set) => ({
    open: false,
    empresaId: undefined,
    handleEmpresaId: (id) => set(() => ({ empresaId: id })),
    handleOpen: (op) => set(() => ({ open: op })),
    clearEmpresaId: () => set(() => ({ empresaId: undefined })),
}))
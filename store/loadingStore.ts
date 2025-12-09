import { create } from "zustand";

interface LoadingState {
    open: boolean;
    handleLoading: (op: boolean) => void;
}

export const loadingStore = create<LoadingState>()((set) => ({
    open: false,
    handleLoading: (op) => set(() => ({ open: op })),
}))
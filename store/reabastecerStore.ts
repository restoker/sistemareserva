import { create } from "zustand";

interface Producto {
    productoId: string;
    cantidad: number;
    precioCompra: number;
    nombre: string;
}

interface ReabastecerState {
    open: boolean;
    idProducts: Producto[];
    handleOpen: (estado: boolean) => void;
    handleProduct: (product: Producto) => void;
}

export const reabastecerStore = create<ReabastecerState>((set) => ({
    open: false,
    idProducts: [],
    handleOpen: (estado) => set({ open: estado }),
    handleProduct: (product) => set((state) => ({ idProducts: [...state.idProducts, product] })),
}))
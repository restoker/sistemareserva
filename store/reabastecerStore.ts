import { create } from "zustand";

interface Producto {
    productoId: string;
    cantidad: number;
    precioCompra: number;
    nombre: string;
    imagen: string;
}

interface ReabastecerState {
    open: boolean;
    idProducts: Producto[];
    handleOpen: (estado: boolean) => void;
    addProduct: (product: Producto, cantidad: number) => void;
    deleteProduct: (idProduct: string, index: number) => void;
}

export const reabastecerStore = create<ReabastecerState>((set, get) => ({
    open: false,
    idProducts: [],
    handleOpen: (estado) => set({ open: estado }),
    // verifica si el id del producto ya esta en el array, si el id ya esta ingresado suma la cantidad
    addProduct: (product, cantidad) => set((state) => {
        const idProducts = get().idProducts;
        const exists = idProducts.find((p) => p.productoId === product.productoId);
        if (exists) {
            return { idProducts: idProducts.map((p) => p.productoId === product.productoId ? { ...p, cantidad: p.cantidad + cantidad } : p) };
        }
        return { idProducts: [...idProducts, { ...product, cantidad: cantidad }] };
    }),
    deleteProduct: (idProduct, index) => set((state) => {
        const idProducts = get().idProducts;
        return { idProducts: idProducts.splice(index, 1) };
    })
}))
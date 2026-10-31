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
    addProduct: (product: Producto, cantidad: number, precio: number) => void;
    deleteProduct: (idProduct: string, index: number) => void;
    clearProducts: () => void;
}

export const reabastecerStore = create<ReabastecerState>((set, get) => ({
    open: false,
    idProducts: [],
    handleOpen: (estado) => set({ open: estado }),
    // verifica si el id del producto ya esta en el array, si el id ya esta ingresado suma la cantidad
    addProduct: (product, cantidad, precio) => set((state) => {
        const idProducts = get().idProducts;
        const exists = idProducts.find((p) => p.productoId === product.productoId);
        if (exists) {
            return { idProducts: idProducts.map((p) => p.productoId === product.productoId ? { ...p, cantidad: cantidad, precioCompra: precio } : p) };
        }
        return { idProducts: [...idProducts, { ...product, cantidad: cantidad, precioCompra: precio }] };
    }),
    deleteProduct: (idProduct, index) => set((state) => {
        const productos = [...state.idProducts];
        productos.splice(index, 1);
        return { idProducts: productos };
    }),
    clearProducts: () => set({ idProducts: [] }),
}))
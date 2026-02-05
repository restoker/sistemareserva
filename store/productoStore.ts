import { create } from "zustand";

interface ProductoState {
    open: boolean;
    productId: string | undefined;
    handleProductId: (id: string) => void;
    handleOpen: (op: boolean) => void;
    clearProductId: () => void;
}

export const productoStore = create<ProductoState>()((set) => ({
    open: false,
    productId: undefined,
    handleProductId: (id) => set(() => ({ productId: id })),
    handleOpen: (op) => set(() => ({ open: op })),
    clearProductId: () => set(() => ({ productId: undefined })),
}))
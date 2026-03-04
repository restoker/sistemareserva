import { create } from "zustand";

interface ProductOrden {
    id: string;
    cantidad: number;
}

interface VentaState {
    lugarId: string;
    ordenes: ProductOrden[];
    handleLugarId: (id: string) => void;
    handleOrden: (orden: ProductOrden[]) => void;
    tipocliente: string;
    handleTipoCliente: (tipo: string) => void;
    clearTipoCliente: () => void;
    clearOrder: () => void;
    clearLugarId: () => void;
}

export const ventaStore = create<VentaState>()(
    (set) => ({
        lugarId: '',
        ordenes: [],
        tipocliente: '',
        handleLugarId: (id) => set(() => ({ lugarId: id })),
        handleOrden: (orden) => set(() => ({ ordenes: orden })),
        handleTipoCliente: (tipo) => set(() => ({ tipocliente: tipo })),
        clearLugarId: () => set(() => ({ lugarId: '' })),
        clearOrder: () => set(() => ({ ordenes: [] })),
        clearTipoCliente: () => set(() => ({ tipocliente: '' })),
    })
)
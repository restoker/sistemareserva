import { create } from "zustand";

interface DataNormalizada {
    id: number;
    realId: string;
    nombre: string;
    fecha: string;
    estado: string | null;
    precioUnidad: number;
    total: number | null;
    cantidad: number;
    resumen: string;
    isHospedaje: boolean;
}

interface PreOrderStore {
    dataRoom: DataNormalizada[];
    dataExtra: DataNormalizada[];
    setInitalDataRoom: (data: DataNormalizada[]) => void;
    setInitialDataExtra: (data: DataNormalizada[]) => void;
    setDataRoom: (data: DataNormalizada) => void;
    setDataExtra: (data: DataNormalizada) => void;
}

export const usePreOrderStore = create<PreOrderStore>((set) => ({
    dataRoom: [],
    dataExtra: [],
    setInitalDataRoom: (data: DataNormalizada[]) => set((state) => ({ dataRoom: data })),
    setInitialDataExtra: (data: DataNormalizada[]) => set((state) => ({ dataExtra: data })),
    setDataRoom: (data: DataNormalizada) => set((state) => ({ dataRoom: [...state.dataRoom, data] })),
    setDataExtra: (data: DataNormalizada) => set((state) => ({ dataExtra: [...state.dataExtra, data] })),
}));

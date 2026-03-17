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
    setDataRoom: (data: number[]) => void;
    setDataExtra: (data: number[]) => void;
}

export const usePreOrderStore = create<PreOrderStore>((set) => ({
    dataRoom: [],
    dataExtra: [],
    setInitalDataRoom: (data: DataNormalizada[]) => set((state) => ({ dataRoom: data })),
    setInitialDataExtra: (data: DataNormalizada[]) => set((state) => ({ dataExtra: data })),
    setDataRoom: (data: number[]) => set((state) => ({
        dataRoom: [...state.dataRoom, ...state.dataExtra.filter(item => data.includes(item.id))],
        dataExtra: state.dataExtra.filter(item => !data.includes(item.id)),
    })),
    setDataExtra: (data: number[]) => set((state) => ({
        dataExtra: [...state.dataExtra, ...state.dataRoom.filter(item => data.includes(item.id))],
        dataRoom: state.dataRoom.filter(item => !data.includes(item.id)),
    })),
}));

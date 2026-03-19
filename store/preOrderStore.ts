import { create } from "zustand";

export interface DataNormalizada {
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
    imagen: string | null;
}

interface PreOrderStore {
    open: boolean;
    dataRoom: DataNormalizada[];
    dataExtra: DataNormalizada[];
    dataToProcess: DataNormalizada[];
    setInitalDataRoom: (data: DataNormalizada[]) => void;
    setInitialDataExtra: (data: DataNormalizada[]) => void;
    setDataToProcess: (data: DataNormalizada[]) => void;
    setDataRoom: (data: number[]) => void;
    setDataExtra: (data: number[]) => void;
    setOpen: (open: boolean) => void;
    cleanDataToProcess: () => void;
}

export const usePreOrderStore = create<PreOrderStore>((set) => ({
    open: false,
    dataRoom: [],
    dataExtra: [],
    dataToProcess: [],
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
    setDataToProcess: (data: DataNormalizada[]) => set((state) => ({ dataToProcess: data })),
    cleanDataToProcess: () => set((state) => ({ dataToProcess: [] })),
    setOpen: (open: boolean) => set((state) => ({ open: open })),
}));

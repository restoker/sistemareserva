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
    isRecojo: boolean;
}

interface PreOrderStore {
    open: boolean;
    isRoom: boolean;
    pagototal: number;
    fee: number;
    dataRoom: DataNormalizada[];
    dataExtra: DataNormalizada[];
    dataToProcess: DataNormalizada[];
    handleFee: (monto: number) => void,
    setInitalDataRoom: (data: DataNormalizada[]) => void;
    setInitialDataExtra: (data: DataNormalizada[]) => void;
    setDataToProcess: (data: DataNormalizada[]) => void;
    setDataRoom: (data: number[]) => void;
    setDataExtra: (data: number[]) => void;
    setOpen: (open: boolean) => void;
    setTotalPayment: (monto: number) => void
    setIsRoom: (isRoom: boolean) => void;
    cleanDataToProcess: () => void;
    cleanTotalPayment: () => void;
    cleanIsRoom: () => void;
}

export const usePreOrderStore = create<PreOrderStore>((set) => ({
    open: false,
    isRoom: false,
    fee: 0,
    dataRoom: [],
    dataExtra: [],
    dataToProcess: [],
    pagototal: 0,
    handleFee: (monto: number) => set((state) => ({ fee: monto })),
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
    setTotalPayment: (monto: number) => set((state) => ({ pagototal: monto })),
    setIsRoom: (isRoom: boolean) => set((state) => ({ isRoom: isRoom })),
    cleanTotalPayment: () => set((state) => ({ pagototal: 0 })),
    cleanIsRoom: () => set((state) => ({ isRoom: false })),
}));

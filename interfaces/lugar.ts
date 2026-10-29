export interface Lugar {
    id: string;
    nombre: string;
    activo: boolean | null;
    imagen?: string | null;
    productos?: {
        id: string;
        activo?: boolean | null;
    }[];
}

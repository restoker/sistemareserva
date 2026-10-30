export interface CategoriaProducto {
    id: string;
    nombre: string;
    activo: boolean | null;
    productos?: {
        id: string;
        nombre: string;
        stock?: number | null;
        activo?: boolean | null;
        precioVenta?: number | null;
    }[];
}

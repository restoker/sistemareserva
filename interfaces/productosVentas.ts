export interface ProductoVenta {
    id: number;
    productoId: string;
    cantidad: number;
    precio: number;
    createdAt: Date;
    createdByUserId: string | null;
    ventaId: number;
}
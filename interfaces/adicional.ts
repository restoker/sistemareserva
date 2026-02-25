export interface Adicional {
    precio: number;
    isActive: boolean | null;
    createdAt: Date | null;
    habitacionId: string;
    observacion: string;
    createdByUserId: string | null;
    cantidad: number;
    isPaid: boolean | null;
    productoId: string;
    total: number | null;
}
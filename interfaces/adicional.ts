export interface Adicional {
    id: string;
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
    producto: {
        nombre: string;
        precioTurista: number;
        imagen: string | null,
    };
}
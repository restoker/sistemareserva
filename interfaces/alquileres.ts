export interface Alquileres {
    id: string;
    createdAt: Date;
    habitacionId: string;
    createdByUserId: string | null;
    total: number;
    recivio: number;
    descuento: number;
    comprobantePagoId: number;
    updateAt: Date | null;
    cajaId: string;
    tipoPago: {
        id: string;
        nombre: string;
    };
}
export interface Ingresos {
    id: string;
    descripcion: string;
    estado: 'activo' | 'anulado' | null;
    monto: number;
    tipoPagoId: string;
    cajaId: string;
    createdByUserId: string | null;
    createdAt: Date | null;
    tipoPago: {
        id: string;
        nombre: string;
    }
}
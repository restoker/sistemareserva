export interface Ingresos {
    id: string;
    descripcion: string;
    estado: 'activo' | 'anulado' | null;
    monto: number;
    tipoPagoId: string;
    cajaId: string;
    createdByUserId: string | null;
    createdAt: Date | null;
    comprobantePagoId: number | null;
    tipoPago: {
        id: string;
        nombre: string;
    }
}
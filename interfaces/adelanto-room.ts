export interface AdelantoRoom {
    activo: boolean | null;
    id: string;
    descripcion: string;
    createdAt: Date | null;
    tipoPagoId: string;
    createdByUserId: string | null;
    cajaId: string;
    monto: number;
    roomId: string;
    estadiaId: string | null;
    habitacion: {
        id: string;
        nombre: string | null;
    };
}
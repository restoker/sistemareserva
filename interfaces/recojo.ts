export interface Recojo {
    id: string;
    precio: number;
    isActive: boolean | null;
    createdAt: Date | null;
    observacion: string;
    comprobantePagoId: number | null;
    isPaid: boolean | null;
    cajaId: string | null;
    reservaId: string;
    roomId: string;
    hora: Date;
    tipoPagoRecojoId: string | null;
    tipoPagoRecojo: {
        id: string;
        nombre: string;
    } | null;
}